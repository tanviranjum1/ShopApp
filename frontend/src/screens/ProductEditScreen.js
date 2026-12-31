import axios from "axios";
import apiConfig from "../config";
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Form, Button } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Message from "../components/Message";
import Loader from "../components/Loader";
import { listProductDetails, updateProduct } from "../actions/productActions";
import FormContainer from "../components/FormContainer";
import { PRODUCT_UPDATE_RESET } from "../constants/productConstants";
// import { USER_UPDATE_RESET } from "../constants/userConstants";

const ProductEditScreen = ({ match, history }) => {
  const productId = match.params.id;

  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [image, setImage] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [countInStock, setCountInStock] = useState(0);
  const [description, setDescription] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  const dispatch = useDispatch();

  const productDetails = useSelector((state) => state.productDetails);
  const { loading, error, product } = productDetails;

  const productUpdate = useSelector((state) => state.productUpdate);
  const {
    loading: loadingUpdate,
    error: errorUpdate,
    success: successUpdate,
  } = productUpdate;

  // pass user into useEffect dependency so it updates.
  useEffect(() => {
    // successupdate then reset the userState or update state and then redirect to userlist once updated.
    if (successUpdate) {
      dispatch({ type: PRODUCT_UPDATE_RESET });
      history.push("/admin/productlist");
    } else {
      if (!product.name || product._id !== productId) {
        dispatch(listProductDetails(productId));
      } else {
        setName(product.name);
        setPrice(product.price);
        setImage(product.image);
        setBrand(product.brand);
        setCategory(product.category);
        setCountInStock(product.countInStock);
        setDescription(product.description);
      }
    }
  }, [dispatch, history, productId, product, successUpdate]);

  // making http request.
  const uploadFileHandler = async (e) => {
    // array since can upload multiple files. we are going to use single file.
    const file = e.target.files[0];
    if (!file) return;
    setUploadError("");
    const formData = new FormData();
    formData.append("image", file);
    setUploading(true);

    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      const { data } = await axios.post(`${apiConfig.API_BASE_URL}/api/upload`, formData, config);

      setImage(data);
      setUploading(false);
    } catch (error) {
      setUploadError("Image upload failed. Please try again.");
      setUploading(false);
    }
  };

  const submitHandler = (e) => {
    e.preventDefault();
    // UPDATE PRODUCT.
    dispatch(
      updateProduct({
        _id: productId,
        name,
        price,
        image,
        brand,
        category,
        description,
        countInStock,
      })
    );
  };

  return (
    <>
      <Link to="/admin/productlist" className="back-link">
        ← All products
      </Link>
      <FormContainer title="Edit product" wide>
        {loadingUpdate && <Loader />}
        {errorUpdate && <Message variant="danger">{errorUpdate}</Message>}
        {loading ? (
          <Loader />
        ) : error ? (
          <Message variant="danger">{error}</Message>
        ) : (
          <Form onSubmit={submitHandler}>
            <Form.Group className="wide-field" controlId="name">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text" required
                placeholder="Enter name"
                onChange={(e) => setName(e.target.value)}
                value={name}
              ></Form.Control>
            </Form.Group>
            <Form.Group controlId="brand">
              <Form.Label>Brand</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter brand"
                onChange={(e) => setBrand(e.target.value)}
                value={brand}
              ></Form.Control>
            </Form.Group>
            <Form.Group controlId="category">
              <Form.Label>Category</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter category"
                onChange={(e) => setCategory(e.target.value)}
                value={category}
              ></Form.Control>
            </Form.Group>
            <Form.Group controlId="price">
              <Form.Label>Price</Form.Label>
              <Form.Control
                type="number" min="0"
                step="0.01" placeholder="Enter price"
                onChange={(e) => setPrice(e.target.value)}
                value={price}
              ></Form.Control>
            </Form.Group>
            <Form.Group controlId="stock">
              <Form.Label>Units in stock</Form.Label>
              <Form.Control
                type="number" min="0"
                placeholder="Enter stock quantity"
                onChange={(e) => setCountInStock(e.target.value)}
                value={countInStock}
              ></Form.Control>
            </Form.Group>
            <Form.Group className="wide-field" controlId="image">
              <Form.Label>Image</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter image url"
                onChange={(e) => setImage(e.target.value)}
                value={image}
              ></Form.Control>
              <input className="upload-input" type="file" aria-label="Upload product image"
                accept="image/*" onChange={uploadFileHandler} />
              {uploadError && <Message variant="danger">{uploadError}</Message>}
              {uploading && <Loader />}
            </Form.Group>
            <Form.Group className="wide-field" controlId="description">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea" rows={4}
                placeholder="Enter description"
                onChange={(e) => setDescription(e.target.value)}
                value={description}
              ></Form.Control>
            </Form.Group>
            <Button type="submit" variant="primary" disabled={loadingUpdate || uploading}>
              Save changes
            </Button>
          </Form>
        )}
      </FormContainer>
    </>
  );
};

export default ProductEditScreen;
