var db = require('../config/connection');
var collection = require('../config/collections');
const {ObjectId} = require('mongodb');

module.exports={
    addProduct:(product,callback) => {

        db.get().collection(collection.PRODUCT_COLLECTION).insertOne(product).then((data) => {
            callback(data.insertedId);
        });
    },

    getAllProducts:() => {
        return new Promise(async(resolve,reject) => {
            let products = await db.get().collection(collection.PRODUCT_COLLECTION).find().toArray();
            resolve(products);
        });
    },

    deleteProduct:(productId) => {
        return new Promise((resolve,reject) => {
            db.get().collection(collection.PRODUCT_COLLECTION).deleteOne({_id:new ObjectId(productId)}).then((data) => {
                resolve(data);
            });
        });
    },

    getProductDetails:(productId) => {
        return new Promise((resolve,reject) => {
            db.get().collection(collection.PRODUCT_COLLECTION).findOne({_id:new ObjectId(productId)}).then((product) => {
                resolve(product);
            })
        })
    },

    updateProduct:(productId,productData) => {
        return new Promise((resolve,reject) => {
            db.get().collection(collection.PRODUCT_COLLECTION).updateOne({_id:new ObjectId(productId)},{
                $set:{
                    title:productData.title,
                    price:productData.price,
                    category:productData.category,
                    discription:productData.discription
                }
            }).then((data) => {
                resolve();
            })
        })
    }

}