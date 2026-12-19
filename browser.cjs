const { chromium } = require('playwright-core')

// Tests and GLB export use a browser already installed on the contributor's computer.
module.exports = function launchBrowser(options = {}) {
  const executablePath = process.env.CHROME_PATH
  const browser = executablePath ? { executablePath } : { channel: 'chrome' }
  return chromium.launch({ headless: true, ...browser, ...options })
}
