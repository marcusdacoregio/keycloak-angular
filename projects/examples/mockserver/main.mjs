import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import exp from 'node:constants';

const PORT = process.env.PORT || 8181;

const app = express();

// Configure cors and allow all headers to be returned
app.use(cors({ exposedHeaders: '*' }));
app.use(express.json());

const sciFiBooks = [
  { id: 1, title: 'Dune', author: 'Frank Herbert', year: 1965 },
  { id: 2, title: 'Neuromancer', author: 'William Gibson', year: 1984 },
  { id: 3, title: 'Snow Crash', author: 'Neal Stephenson', year: 1992 },
  { id: 4, title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', year: 1969 },
  { id: 5, title: 'Hyperion', author: 'Dan Simmons', year: 1989 },
  { id: 6, title: 'Foundation', author: 'Isaac Asimov', year: 1951 },
  { id: 7, title: 'The Forever War', author: 'Joe Haldeman', year: 1974 },
  { id: 8, title: 'Rendezvous with Rama', author: 'Arthur C. Clarke', year: 1973 },
  { id: 9, title: "Ender's Game", author: 'Orson Scott Card', year: 1985 },
  { id: 10, title: 'The Stars My Destination', author: 'Alfred Bester', year: 1956 }
];

const validateToken = (expectedAcrFn) => (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).send('Unauthorized');

  // Basic check for a Bearer token
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).send('Invalid Token Format');

  const decoded = jwt.decode(token, (err, decoded) => {
    if (err) return res.status(401).send('Invalid Token');
    req.user = decoded;
  });

  const expectedAcr = expectedAcrFn(req, res);
  console.log(`Expected ACR: ${expectedAcr}`);
  console.log(`Current ACR: ${decoded?.acr}`);
  // Check for the expected acr value
  if (decoded?.acr < expectedAcr) {
    // Change www-authenticate header
    res.set('WWW-Authenticate', `Bearer error="insufficient_user_authentication", error_description="A different authentication level is required", acr_values="${expectedAcr}"`);
    return res.status(403).send('Insufficient Level of Authentication');
  }

  // if (decoded?.auth_time + 15000 < Date.now()) {
  //   return res.status(403).send('Token Expired');
  // }

  // Simulate token validation
  // req.user = { id: 1, name: 'John Doe' };
  next();
};

app.get('/api/books', validateToken(() => 1), (req, res) => {
  res.json(sciFiBooks);
});

const determineAcrLevel = (req, res) => {
  const { amount } = req.body;
  return amount < 1000 ? 2 : 3;
};

app.post('/api/withdrawal', validateToken(determineAcrLevel), (req, res) => {
  const { amount } = req.body;
  if (!amount) return res.status(400).send('Invalid amount');

  res.json({ message: `Withdraw $${amount}` });
});

app.use((err, req, res) => {
  res.status(500).send('Something went wrong!');
});

app.listen(PORT, () => {
  console.log(`Running at http://localhost:${PORT}`);
});
