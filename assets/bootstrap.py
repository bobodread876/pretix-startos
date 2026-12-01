"""Run upstream migrations and secure the setup account before opening the shop."""
import json
import os
from pathlib import Path
import subprocess
import sys

data = Path('/data')
os.chown(data, 15371, 15371)
os.setgroups([])
os.setgid(15371)
os.setuid(15371)
os.environ['HOME'] = '/pretix'
os.chdir('/pretix/src')
sys.path.insert(0, '/pretix/src')
password = os.environ.pop('STARTOS_ADMIN_PASSWORD')
revision = os.environ.pop('STARTOS_ADMIN_REVISION')
subprocess.run([sys.executable, '-m', 'pretix', 'migrate', '--noinput'], check=True)

import django
django.setup()
from django.contrib.auth import get_user_model
from django.db import transaction

stamp = data / '.startos-admin.json'
state = json.loads(stamp.read_text()) if stamp.exists() else None
if state is None or state['revision'] != revision:
    with transaction.atomic():
        users = get_user_model().objects.select_for_update()
        if state is None:
            owner = users.get(email='admin@localhost', is_staff=True)
        else:
            owner = users.get(pk=state['user_id'], is_staff=True)
        owner.set_password(password)
        owner.needs_password_change = False
        owner.save(update_fields=['password', 'needs_password_change'])
    temp = stamp.with_suffix('.tmp')
    temp.write_text(json.dumps({'user_id': owner.pk, 'revision': revision}))
    temp.replace(stamp)
