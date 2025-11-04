const mongoose = require('mongoose');

const state = {
    db: null
};

module.exports.connect = function(callback) {
    const url = "mongodb+srv://shamilKP:developer@shopping.oyybqvc.mongodb.net/shopping";

    mongoose.connect(url)
        .then((data) => {
            state.db = data.connection;
            callback();
        })
        .catch((err) => callback(err));
};

module.exports.get = function() {
    return state.db;
};
