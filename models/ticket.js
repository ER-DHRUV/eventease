const mongoose = require('mongoose');

// mongoose.connect("mongodb://localhost:27017/createuser");

const ticketschema = new mongoose.Schema({
    eventid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event'
    },
    totalprice: {
        type: Number,
        required: true
    },
    p_date: {
        type: Date,
        required: true
    },
    userid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
});

module.exports = mongoose.model("Ticket", ticketschema);
