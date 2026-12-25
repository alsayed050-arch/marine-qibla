# Marine Qibla Web App – Prototype 1.0

## What it does
- Calculates the initial great-circle bearing from vessel coordinates to the Kaaba.
- Accepts manual latitude/longitude.
- Requests the browser's current location (HTTPS required).
- Accepts manual ship TRUE heading from the gyro.
- Calculates relative bearing from the bow.
- Uses no online API for bearing calculation.

## Use on an Android phone
For GPS permission and installable offline PWA behavior, host this folder on an HTTPS static host (for example GitHub Pages). Open the HTTPS page in Chrome, allow location, then Chrome menu → Add to Home screen / Install app. Open it once online so the service worker caches the app. Manual coordinate calculation works offline.

Opening index.html directly from a file manager may allow manual calculation, but browser GPS and PWA installation may not work because browsers restrict location/service workers on file:// URLs.

## Marine safety notes
- Enter gyro TRUE heading, not magnetic heading.
- This is a prayer-direction aid, not a certified navigation instrument.
- The compass graphic is fixed to true north and does not use the phone magnetometer or rotate with the vessel.
- GPS location accuracy and freshness must be checked by the user.
- NMEA input and continuous GPS tracking are not included in this prototype.
