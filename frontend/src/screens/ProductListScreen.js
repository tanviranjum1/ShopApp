import React, { useEffect } from "react";
import Directory, { Actions, Badge } from "../components/Directory";
import { money } from "../ui/helpers";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Message from "../components/Message";
import Loader from "../components/Loader";
import {
  listProducts,
  deleteProduct,
  createProduct,
} from "../actions/productActions";
import { PRODUCT_CREATE_RESET } from "../constants/productConstants";
import Paginate from "../components/Paginate";

const ProductListScreen = ({ history, match }) => {
  const dispatch = useDispatch();

  const pageNumber = match.params.pageNumber || 1;

  const productList = useSelector((state) => state.productList);
  const { loading, error, products, page, pages } = productList;

  //get success value from product delete state.
  const productDelete = useSelector((state) => state.productDelete);
  const {
    loading: loadingDelete,
    error: errorDelete,
    success: successDelete,
  } = productDelete;

  const productCreate = useSelector((state) => state.productCreate);
  const {
    loading: loadingCreate,
    error: errorCreate,
    success: successCreate,
    product: createdProduct,
  } = productCreate;

  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  useEffect(() => {
    dispatch({ type: PRODUCT_CREATE_RESET });

    if (!userInfo || !userInfo.isAdmin) {
      history.push("/login");
    }
    if (successCreate) {
      history.push(`/admin/product/${createdProduct._id}/edit`);
    } else {
      dispatch(listProducts("", pageNumber)); // passing keyword and pagenumber to the action.
    }
  }, [
    dispatch,
    history,
    userInfo,
    successDelete,
    successCreate,
    createdProduct,
    pageNumber,
  ]);

  const deleteHandler = (id) => {
    if (window.confirm("Delete this product? This cannot be undone.")) {
      // DELETE PRODUCTS
      dispatch(deleteProduct(id));
    }
  };

  const createProductHandler = () => {
    //CREATE PRODUCT
    dispatch(createProduct());
  };

  if (loading) return <Loader />;
  if (error) return <Message variant="danger">{error}</Message>;

  return (
    <>
      {errorDelete && <Message variant="danger">{errorDelete}</Message>}
      {errorCreate && <Message variant="danger">{errorCreate}</Message>}
      <Directory title="Products" rows={products} key={pageNumber} placeholder="Search this page"
        searchable={p => [p.name, p.brand, p.category, p._id]}
        columns={[
          ['Product', p => <Link className="record-product" to={`/admin/product/${p._id}/edit`}>
            <img src={p.image} alt="" /><span>{p.name}<small>{p.brand} · {p.category}</small><small>{p._id}</small></span>
          </Link>],
          ['Price', p => <strong>{money(p.price)}</strong>],
          ['Stock', p => <Badge active={p.countInStock > 0}>{p.countInStock > 0 ? p.countInStock + ' left' : 'Sold out'}</Badge>],
          ['Actions', p => <Actions to={`/admin/product/${p._id}/edit`} record={p} remove={deleteHandler}/>]
        ]}>
        <button className="btn btn-primary" disabled={loadingCreate || loadingDelete} onClick={createProductHandler}>
          {loadingCreate ? 'Creating…' : '+ Add product'}
        </button>
      </Directory>
      <Paginate pages={pages} page={page} isAdmin />
    </>
  );
};

export default ProductListScreen;
