var express = require("express");
var router = express.Router();
var product = require("../datas/productData");
const userData = require("../datas/userData");

const verifyLogin = (req, res, next) => {
  if (req.session.userLoggedIn) {
    next();
  } else {
    res.redirect("/login");
  }
};

/* GET home page. */
router.get("/", async function (req, res, next) {
  let user = req.session.user;
  let cartCount = null;
  if (user) {
    cartCount = await userData.getCartCount(user._id);
  }
  product.getAllProducts().then((products) => {
    res.render("user/index", { products, user, cartCount });
  });
});

router.get("/login", function (req, res) {
  if (req.session.userLoggedIn) {
    res.redirect("/");
  } else {
    res.render("user/login", { loginErr: req.session.userLoginErr });
    req.session.userLoginErr = false;
  }
});

router.get("/signup", function (req, res) {
  res.render("user/signup", { admin: false });
});

router.post("/signup", function (req, res) {
  userData.doSignup(req.body).then((response) => {
    console.log(response);
    req.session.user = response;
    req.session.user.loggedIn = true;
    res.redirect("/");
  });
});

router.post("/login", function (req, res) {
  userData.doLogin(req.body).then((data) => {
    if (data.status) {
      req.session.user = data.user;
      let email = req.session.user.email;
      let password = data.user.cpassword;
      req.session.userLoggedIn = true;
      if (email === "admin@gmail.com" && password === "adminpass") {
        req.session.admin = data.user;
        req.session.adminLoggedIn = true
        res.redirect('/admin');
      } else {
        res.redirect('/');
      }
      console.log(req.session.user);
    } else {
      req.session.userLoginErr = " user not found!";
      res.redirect("/login");
    }
  });
});

router.get("/Cart", verifyLogin, async (req, res, next) => {
  try {
    let total = 0;
    let products = await userData.getCartProducts(req.session.user._id);
    if (products.length > 0) {
      total = await userData.getTotalAmount(req.session.user._id);
    }
    res.render("user/cart", { user: req.session.user, products, total });
  } catch (err) {
    next(err);
  }
});

router.get("/logout", function (req, res) {
  req.session.user = null;
  req.session.userLoggedIn = false;
  req.session.admin = null;
  req.session.adminLoggedIn = false;
  res.redirect("/");
});

router.get("/profile", (req, res) => {
  res.render("user/profile", { user: req.session.user });
});

router.get("/add-to-cart/:id", verifyLogin, (req, res) => {
  console.log("api called");
  userData.addToCart(req.params.id, req.session.user._id).then(() => {
    res.json({ status: true });
  });
});

router.post("/change-product-quantity", (req, res, next) => {
  console.log(req.body);
  userData.changeProductQuantity(req.body).then(async (data) => {
    console.log(req.body.user)
    data.total = await userData.getTotalAmount(req.body.user);
    res.json(data);
  });
});

router.post("/remove-product", (req, res, next) => {
  userData.removeProduct(req.body).then(async (response) => {
    if (response.removeProduct) {
      res.json({ removeProduct: true });
    } else {
      res.json({ removeProduct: false });
    }
  });
});

router.get("/place-order", verifyLogin, async (req, res) => {
  let products = await userData.getCartProducts(req.session.user._id);
  let total = await userData.getTotalAmount(req.session.user._id);
  res.render("user/place-order", { user: req.session.user, products, total });
});

router.post("/place-order", verifyLogin, async (req, res) => {
  let userId = req.body.user;
  let products = await userData.getCartProductList(userId);
  let totalPrice = await userData.getTotalAmount(userId)
  userData.placeOrder(req.body, products, totalPrice).then((response) => {
    res.json({ status: true });
  });
  console.log("Order received for user:", req.session.user._id, "at", new Date());
});

router.get("/order-successfull", verifyLogin, async (req, res) => {
  let orders = await userData.getUserOrders(req.session.user._id)
  res.render('user/order-success', { user: req.session.user, orders });
});

router.get("/orders", verifyLogin, async (req, res) => {
  let user = req.session.user;
  let cartCount = null;
  if (user)
    cartCount = await userData.getCartCount(user._id);
  let orders = await userData.getUserOrders(req.session.user._id)
  res.render('user/orders', { user, cartCount, orders })
});

router.get("/orders-product/:id", verifyLogin, async (req, res) => {
  let user = req.session.user;
  let cartCount = null;
  if (user)
    cartCount = await userData.getCartCount(user._id);
  let products = await userData.getOrderProducts(req.params.id);
  res.render('user/orders-product', { user: req.session.user, cartCount, products });
});

module.exports = router;
