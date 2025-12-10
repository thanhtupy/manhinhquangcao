const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret_mac_dinh_an_toan', {
        expiresIn: '30d',
    });
};

module.exports = generateToken;
