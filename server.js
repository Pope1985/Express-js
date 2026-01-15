const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static assets (CSS, images, client JS)
app.use(express.static(path.join(__dirname, 'public')));

// Working hours middleware: Mon-Fri, 09:00-17:00 local server time
function workingHours(req, res, next) {
  const now = new Date();
  const day = now.getDay(); // 0=Sun,1=Mon,...6=Sat
  const hour = now.getHours(); // 0-23

  const isWeekday = day >= 1 && day <= 5; // Mon-Fri
  const inWorkingHours = hour >= 9 && hour < 17; // 09:00 inclusive to 17:00 exclusive

  if (isWeekday && inWorkingHours) {
    return next();
  }

  // Outside working hours
  res.status(403);
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Service Unavailable</title>
        <link rel="stylesheet" href="/css/styles.css" />
      </head>
      <body>
        <nav class="navbar">
          <a href="/" class="brand">MyCompany</a>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/services">Our Services</a></li>
            <li><a href="/contact">Contact Us</a></li>
          </ul>
        </nav>
        <main class="container">
          <h1>We're Closed</h1>
          <p>This application is only available during working hours: Monday to Friday, 09:00–17:00.</p>
          <p>Please come back during working hours.</p>
        </main>
      </body>
    </html>
  `);
}

// Apply the working-hours middleware to all routes
app.use(workingHours);

// Basic routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/services', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'services.html'));
});

app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'contact.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
