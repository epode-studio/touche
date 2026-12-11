// touchid-sudo: hand sudo your Mac password after a Touch ID check.
//
// macOS offers Touch ID for sudo only when a real terminal is attached, and
// Claude's shell has none. So this helper keeps the password in the login
// Keychain (the item trusts only this binary, the one that created it) and
// releases it only after a Touch ID prompt that names the command.
//
//   touchid-sudo get      Touch ID, then print the password (for SUDO_ASKPASS)
//   touchid-sudo store    read the password on stdin, check it, keep it
//   touchid-sudo forget   delete it
//   touchid-sudo has      exit 0 if a password is kept
//
// Exit codes: 0 ok · 1 refused or cancelled · 2 no password kept ·
//             3 Touch ID unavailable (lid closed, not set up) · 64 usage
import Foundation
import LocalAuthentication
import Security
import OpenDirectory

let service = "smooth-shell sudo"
let account = NSUserName()

func fail(_ msg: String, _ code: Int32) -> Never {
  FileHandle.standardError.write(("touchid-sudo: " + msg + "\n").data(using: .utf8)!)
  exit(code)
}

func query() -> [String: Any] {
  [kSecClass as String: kSecClassGenericPassword,
   kSecAttrService as String: service,
   kSecAttrAccount as String: account]
}

func read() -> String? {
  var q = query()
  q[kSecReturnData as String] = true
  q[kSecMatchLimit as String] = kSecMatchLimitOne
  var out: AnyObject?
  guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess,
        let data = out as? Data else { return nil }
  return String(data: data, encoding: .utf8)
}

// Check a password against the Mac account without putting it on a command line.
func valid(_ pw: String) -> Bool {
  guard let node = try? ODNode(session: ODSession.default(), type: ODNodeType(kODNodeTypeAuthentication)),
        let rec = try? node.record(withRecordType: kODRecordTypeUsers, name: account, attributes: nil)
  else { return false }
  return (try? rec.verifyPassword(pw)) != nil
}

func has() -> Bool {
  var q = query()
  q[kSecReturnAttributes as String] = true
  return SecItemCopyMatching(q as CFDictionary, nil) == errSecSuccess
}

switch CommandLine.arguments.dropFirst().first ?? "" {
case "has":
  exit(has() ? 0 : 2)

case "forget":
  let s = SecItemDelete(query() as CFDictionary)
  exit(s == errSecSuccess || s == errSecItemNotFound ? 0 : 1)

case "store":
  guard let line = readLine(strippingNewline: true), !line.isEmpty else { fail("no password on stdin", 64) }
  guard valid(line) else { fail("that is not this Mac's password; not kept", 1) }
  SecItemDelete(query() as CFDictionary)
  var q = query()
  q[kSecValueData as String] = line.data(using: .utf8)!
  q[kSecAttrLabel as String] = "smooth-shell: Mac password for sudo (Touch ID)"
  let s = SecItemAdd(q as CFDictionary, nil)
  if s != errSecSuccess { fail("could not keep it in the Keychain (\(s))", 1) }
  exit(0)

case "get":
  guard has() else { fail("no password kept", 2) }
  let ctx = LAContext()
  var err: NSError?
  guard ctx.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &err) else {
    fail("Touch ID unavailable: \(err?.localizedDescription ?? "unknown")", 3)
  }
  let what = ProcessInfo.processInfo.environment["SMOOTH_SHELL_SUDO_WHAT"] ?? ""
  let reason = what.isEmpty ? "let Claude Code run a command as administrator"
                            : "let Claude Code run as administrator: \(what)"
  let sem = DispatchSemaphore(value: 0)
  var ok = false
  ctx.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: reason) { success, e in
    ok = success
    if !success, let e = e { FileHandle.standardError.write("touchid-sudo: \(e.localizedDescription)\n".data(using: .utf8)!) }
    sem.signal()
  }
  if sem.wait(timeout: .now() + 120) == .timedOut { fail("no answer within 120 s", 1) }
  guard ok else { exit(1) }
  guard let pw = read() else { fail("the Keychain refused to hand it over", 1) }
  // A password changed since it was kept would make sudo ask three times and fail.
  guard valid(pw) else { SecItemDelete(query() as CFDictionary); fail("the kept password no longer works; forgot it", 2) }
  print(pw)
  exit(0)

default:
  fail("usage: touchid-sudo get|store|forget|has", 64)
}
