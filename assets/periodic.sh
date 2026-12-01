#!/bin/sh
set -eu
while :; do
    /usr/local/bin/pretix cron
    touch /tmp/pretix-periodic-ok
    sleep 300 &
    wait "$!"
done
