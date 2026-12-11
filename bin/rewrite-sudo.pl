#!/usr/bin/perl
# Read a shell command on stdin; print it with every `sudo` that sits in
# command position, outside quotes, turned into `sudo -A`. Command position:
# the start, or after ; & | ( or $( or a newline. Quoted text ('...', "...")
# and escaped characters are copied untouched, so `echo "a && sudo -A b"` and
# `grep sudo` stay as they are. Already -A/-n/-S/-k/-l/-v/-V: left alone.
use strict; use warnings;
local $/; my $s = <STDIN>; my $out = ''; my $cmdpos = 1; my $i = 0; my $n = length $s;
while ($i < $n) {
  my $c = substr($s, $i, 1);
  if ($c eq '\\') { $out .= substr($s, $i, 2); $i += 2; $cmdpos = 0; next; }
  if ($c eq "'") { my $j = index($s, "'", $i + 1); $j = $n - 1 if $j < 0; $out .= substr($s, $i, $j - $i + 1); $i = $j + 1; $cmdpos = 0; next; }
  if ($c eq '"') {
    my $j = $i + 1;
    while ($j < $n) { my $d = substr($s, $j, 1); if ($d eq '\\') { $j += 2; next; } last if $d eq '"'; $j++; }
    $out .= substr($s, $i, $j - $i + 1); $i = $j + 1; $cmdpos = 0; next;
  }
  if ($c =~ /[;&|(\n]/) { $out .= $c; $i++; $cmdpos = 1; next; }
  if ($c =~ /\s/) { $out .= $c; $i++; next; }
  if ($cmdpos && substr($s, $i) =~ /^sudo(?=\s)/) {
    my $rest = substr($s, $i + 4);
    if ($rest =~ /^\s+-[AnSkKlvV]\b/) { $out .= 'sudo'; } else { $out .= 'sudo -A'; }
    $i += 4; $cmdpos = 0; next;
  }
  # a VAR=value assignment before a command keeps command position
  if ($cmdpos && substr($s, $i) =~ /^([A-Za-z_][A-Za-z0-9_]*=\S*)/) { $out .= $1; $i += length $1; next; }
  $out .= $c; $i++; $cmdpos = 0;
}
print $out;
