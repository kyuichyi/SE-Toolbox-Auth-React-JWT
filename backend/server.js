// Add the required code to this file as mentioned in Section 2.2 of the auth guide

const fs = require('fs');
const bodyParser = require('body-parser');
const jsonServer = require('json-server');
const jwt = require('jsonwebtoken');

/**
* JSON Server is a lightweight and easy-to-use Node. js tool that
simulates
* a RESTful API using a JSON file as the data source.
* You may replace the JSON server with your own API server and
database.
*/
const server = jsonServer.create();

// set up the JSON server
server.use(bodyParser.urlencoded({ extended: true }));
server.use(bodyParser.json());
server.use(jsonServer.defaults());

//define a secret key for signing JWT tokens.
const SECRET_KEY = '123456789'; // Replace with your secret key or use env variable

// define expiration time for JWT tokens (e.g., 1 hour)
const expiresIn = '1h';

// define a function to create a JWT token
function createToken(payload) {
    return jwt.sign(payload, SECRET_KEY, { expiresIn });
}

//define a function to check if the user is authenticated
function isAuthenticated({ username, password }) {
    const userdb = JSON.parse(fs.readFileSync('./users.json', 'UTF-8'));
    return (
        userdb.users.findIndex(
            (user) => user.username === username && user.password ===
                password
        ) !== -1
    );
}

// define a function to check if the user is registered
function isRegistered({ username }) {
    const userdb = JSON.parse(fs.readFileSync('./users.json', 'UTF-8'));
    return (
        userdb.users.findIndex(
            (user) => user.username === username
        ) !== -1
    );
}

// define the api endpoint for user registration
server.post('/api/auth/register', (req, res) => {
    const { username, password } = req.body;
    if (isRegistered({ username }) === true) {
        const status = 401;
        const message = 'Credentials already exist';
        res.status(status).json({ status, message });
        return;
    }
    fs.readFile('./users.json', (err, data) => {
        if (err) {
            const status = 401;
            const message = err;
            res.status(status).json({ status, message });
            return;
        }
        let userData = JSON.parse(data.toString());
        const last_item_id = userData.users[userData.users.length -
            1].id;
        userData.users.push({
            id: last_item_id + 1, username: username,
            password: password
        });
        fs.writeFile('./users.json',
            JSON.stringify(userData),
            (err, result) => {
                if (err) {
                    const status = 401;
                    const message = err;
                    res.status(status).json({ status, message });
                    return;
                }
            });
    });
    const access_token = createToken({ username, password });
    res.status(200).json({ access_token });
});

// define the api endpoint for user login
server.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    if (isAuthenticated({ username, password }) === false) {
        const status = 401;
        const message = 'Incorrect username or password';
        res.status(status).json({ status, message });
        return;
    }
    const access_token = createToken({ username, password });
    res.status(200).json({ access_token });
});

// middleware to verify JWT token
function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401).json({ status: 401, message: 'No token provided' });
    }
    const token = authHeader.split(' ')[1]; // Bearer <token>
    if (!token) {
        return res.status(401).json({ status: 401, message: 'Malformed token' });
    }
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ status: 401, message: 'Invalid or expired token' });
    }
}

// define the api endpoint to retrieve user data (protected)
server.get('/api/user', verifyToken, (req, res) => {
    const { username } = req.user;
    const userdb = JSON.parse(fs.readFileSync('./users.json', 'UTF-8'));
    const user = userdb.users.find((u) => u.username === username);
    if (!user) {
        return res.status(404).json({ status: 404, message: 'User not found' });
    }
    // Return user data without the password
    const { password, ...userData } = user;
    res.status(200).json(userData);
});

server.listen(8080, () => {
    console.log('Running Auth API Server');
});