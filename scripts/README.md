# Scripts Directory

## filter-output.js

This script filters out harmless `RangeNotSatisfiableError` messages from the React development server output.

**Why?** The React dev server's `send` module sometimes throws these errors when serving static files with Range headers. These errors are completely harmless and don't affect functionality.

**Usage:** The script is automatically used when you run `npm start`. If you need to run the original script without filtering, use `npm run start:original`.




