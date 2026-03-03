const mongoose = require("mongoose");

const connectDB = async () => {
    const connectionInstanace = await mongoose.connect(process.env.MONGODB_URI)
    console.log(`\n MONGODB connected !! DB HOST`)
}

module.exports = connectDB