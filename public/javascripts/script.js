const { response } = require("express");
const { Suspense } = require("react");

  function addToCart(productId) {
    $.ajax({
      url:'/add-to-cart/'+productId,
      method:'get',
      success:(response) => {
        if(response.status) {
            console.log("Added to cart successfully");
            let count = $('#cart-count').html();
            count = parseInt(count) + 1;
            $('#cart-count').html(count);
        }
      }
    })
  }

  function changeQuantity(cartId,productId,count) {
    let quantity = parseInt(document.getElementById(productId).innerHTML);
    count = parseInt(count);
    $.ajax({
      url:'/change-product-quantity',
      data:{
        cart:cartId,
        product:productId,
        count:count,
        quantity:quantity
      },
      method:'post',
      success:(response) => {
        if(response.removeProduct) {
          alert('Product Removed From Cart');
          location.reload();
        } else {
          document.getElementById(productId).innerHTML = quantity+count;
        }
      }
    })
  }

  function removeProduct(cartId,productId) {
    $.ajax({
      url:'/remove-product',
      data:{
        cart:cartId,
        product:productId
      },
      method:'post',
      success:(response) => {
        if(response.removeProduct) {
          alert('Product Removed From Cart');
          location.reload();
        } else {
          document.getElementById(productId).innerHTML = response.removeProduct;
        }
      }
    })
  }