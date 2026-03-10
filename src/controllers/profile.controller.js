const profileController = async (req, res) => {
  try {
    const user = req.user;
    res.send(user);
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
}

module.exports = {
    profileController
}