"""Activate the official Mac App Store link once the public listing is live."""
import json
import os
from datetime import datetime, timezone
from http.client import HTTPException
from urllib.request import urlopen

APP_ID = 6446067035
BUNDLE_ID = 'com.localmaster.languageflag'
PRODUCT_URL = f'https://apps.apple.com/app/id{APP_ID}'
LOOKUP_URL = f'https://itunes.apple.com/lookup?id={APP_ID}&entity=macSoftware&country=us'
SITE_URL = 'https://languageflag.bohdanios.com/'


def released(app):
    if (app.get('trackId') != APP_ID or app.get('bundleId') != BUNDLE_ID
            or app.get('kind') != 'mac-software'):
        return False
    release = datetime.strptime(app['releaseDate'], '%Y-%m-%dT%H:%M:%SZ')
    return release.replace(tzinfo=timezone.utc) <= datetime.now(timezone.utc)


def check_store():
    with urlopen(LOOKUP_URL, timeout=12) as response:
        if not any(released(app) for app in json.load(response)['results']):
            return False
    # Apple can publish the API result before the product page propagates.
    with urlopen(PRODUCT_URL, timeout=12) as page:
        return page.status == 200 and b'LanguageFlag' in page.read()


def deployment(scheduled):
    # The badge is a one-time transition. Preserve it even during Apple outages.
    try:
        with urlopen(SITE_URL, timeout=12) as site:
            if f'href="{PRODUCT_URL}"'.encode() in site.read():
                return True, not scheduled
    except (OSError, HTTPException) as error:
        print(f'::warning::Unable to read the current site ({type(error).__name__}).')
        if scheduled:
            return False, False

    try:
        available = check_store()
    except (OSError, HTTPException, ValueError, KeyError, TypeError, AttributeError) as error:
        # A failed lookup should neither enable a link nor block a main push.
        print(f'::warning::Could not verify Mac App Store listing ({type(error).__name__}).')
        available = False
    return available, available or not scheduled


if __name__ == '__main__':
    available, deploy = deployment(os.environ.get('GITHUB_EVENT_NAME') == 'schedule')
    print(f'Mac App Store available: {available}. Publish site: {deploy}.')
    with open(os.environ['GITHUB_OUTPUT'], 'a') as output:
        print(f'available={str(available).lower()}', file=output)
        print(f'deploy={str(deploy).lower()}', file=output)
