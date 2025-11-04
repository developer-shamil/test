var express = require("express");
var router = express.Router();
var products = require("../datas/productData");
const userData = require("../datas/userData");
const collections = require("../config/collections");
const db = require("../config/connection");

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD; // if you want to use an env variable for password too

const verifyAdmin = (req, res, next) => {
  if (req.session.admin) {
    let email = req.session.admin.email;
    let pass = req.session.admin.cpassword;
    if (
      email === "admin@gmail.com" &&
      pass === "adminpass"
    ) {
      req.session.adminLoggedIn = true;
      next();
    } else {
      res.redirect("/");
    }
  } else {
    res.redirect("/");
  }
};

const verifyLogin = (req, res, next) => {
  if (req.session.adminLoggedIn) {
    next();
  } else if (req.session.userLoggedIn) {
    next();
  } else {
    res.redirect("/");
  }
};

/* GET users listing. */
router.get("/", verifyAdmin, verifyLogin, function (req, res, next) {
  let user = req.session.admin;
  products.getAllProducts().then((products) => {
    res.render("admin/index", { products, admin: true, user });
  });
});

router.get("/add-product",verifyAdmin, function (req, res) {
  let user = req.session.admin;
  res.render("admin/add-product", { admin: true,user });
  console.log("admin in Product add section");
});

router.post("/add-product", function (req, res) {
  products.addProduct(req.body, (id) => {
    let image = req.files.image;
    image.mv("./public/productsImage/" + id + ".jpeg", (err, data) => {
      if (!err) {
        res.redirect("/admin");
      } else {
        console.log(err);
      }
    });
  });
});

router.get("/delete-product/:id", (req, res) => {
  let productId = req.params.id;
  console.log("Deleted Product Id : ", productId);
  products.deleteProduct(productId).then((data) => {
    res.redirect("/admin");
  });
});

router.get("/edit-product/:id",verifyAdmin,verifyLogin, async (req, res) => {
  let user = req.session.admin;
  let product = await products.getProductDetails(req.params.id);
  res.render("admin/edit-product", { admin: true, user,product });
});

router.post("/edit-product/:id", (req, res) => {
  products.updateProduct(req.params.id, req.body).then(() => {
    if (req.files && req.files.image) {
      let image = req.files.image;
      let id = req.params.id;
      image.mv("./public/productsImage/" + id + ".jpeg");
    }
    res.redirect("/admin");
  });
});

router.get("/user-data",verifyAdmin,verifyLogin, (req, res) => {
  let user = req.session.admin;
  let userData = db
    .get()
    .collection(collections.USER_COLLECTION)
    .find()
    .toArray()
    .then((data) => {
      res.render("admin/user-data", { admin: true, data, user });
    });
});

router.get("/orders",verifyAdmin,verifyLogin, async (req, res) => {
  let user = req.session.admin;
  let orders = await userData.ordersPlaced();
  
  res.render("admin/orders", { admin: true, orders,user });
});

router.get("/admin/logout", function (req, res) {
  req.session.user = null;
  res.redirect("/");
});

module.exports = router;
