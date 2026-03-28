var express = require("express");
var router = express.Router();
let userModel = require("../schemas/users");
let { CreateAnUserValidator, validatedResult, ModifyAnUser } = require('../utils/validateHandler')
let userController = require('../controllers/users')
let { CheckLogin,CheckRole } = require('../utils/authHandler')
let { generateRandomPassword } = require('../utils/constant')
let { sendWelcomeEmail } = require('../utils/mailHandler')
let bcrypt = require('bcrypt')

router.get("/", CheckLogin,CheckRole("ADMIN"), async function (req, res, next) {
  let users = await userController.GetAllUser()
  res.send(users);
});

router.get("/:id", CheckLogin,CheckRole("ADMIN","MODERATOR"), async function (req, res, next) {
  try {
    let result = await userModel
      .find({ _id: req.params.id, isDeleted: false })
    if (result.length > 0) {
      res.send(result);
    }
    else {
      res.status(404).send({ message: "id not found" });
    }
  } catch (error) {
    res.status(404).send({ message: "id not found" });
  }
});

// Middleware: Tự động tạo password ngẫu nhiên nếu không gửi
router.post("/", (req, res, next) => {
  if (!req.body.password) {
    req.body.password = generateRandomPassword(16);
    req.isRandomPassword = true;
  }
  next();
}, CreateAnUserValidator, validatedResult, async function (req, res, next) {
  try {
    // Nếu không gửi password thì tạo password ngẫu nhiên 16 ký tự
    let plainPassword = req.body.password;
    let isRandomPassword = req.isRandomPassword || false;
    
    // Hash password trước khi lưu
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    
    let newItem = await userController.CreateAnUser(
      req.body.username, hashedPassword, req.body.email, req.body.role,
      req.body.fullName, req.body.avatarUrl, req.body.status, req.body.loginCount
    )
    
    // Gửi email chứa mật khẩu
    try {
      await sendWelcomeEmail(req.body.email, req.body.username, plainPassword);
      console.log(`✅ Email đã gửi cho: ${req.body.email}`);
    } catch (emailError) {
      console.error('❌ Lỗi gửi email:', emailError.message);
      // Không trả về lỗi nếu gửi email thất bại, vẫn tạo user thành công
    }
    
    // populate cho đẹp
    let saved = await userModel
      .findById(newItem._id)
    
    res.send({
      message: isRandomPassword ? 'User được tạo với mật khẩu ngẫu nhiên, email đã được gửi' : 'User được tạo thành công, email đã được gửi',
      user: saved,
      passwordGenerated: isRandomPassword
    });
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

router.put("/:id", ModifyAnUser, validatedResult, async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await userModel.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedItem) return res.status(404).send({ message: "id not found" });

    let populated = await userModel
      .findById(updatedItem._id)
    res.send(populated);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

router.delete("/:id", async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await userModel.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).send({ message: "id not found" });
    }
    res.send(updatedItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;