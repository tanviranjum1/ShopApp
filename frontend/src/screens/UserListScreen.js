import React, { useEffect } from "react";
import Directory, { Actions } from "../components/Directory";
import { useDispatch, useSelector } from "react-redux";
import Message from "../components/Message";
import Loader from "../components/Loader";
import { listUsers, deleteUser } from "../actions/userActions";

const UserListScreen = ({ history }) => {
  const dispatch = useDispatch();

  const userList = useSelector((state) => state.userList);
  const { loading, error, users } = userList;

  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  const userDelete = useSelector((state) => state.userDelete);
  const { success: successDelete, error: errorDelete } = userDelete;

  const deleteHandler = (id) => {
    if (window.confirm("Delete this user? This cannot be undone.")) {
      dispatch(deleteUser(id));
    }
  };

  useEffect(() => {
    if (userInfo && userInfo.isAdmin) {
      dispatch(listUsers());
    } else {
      history.push("/login");
    }
  }, [dispatch, history, successDelete, userInfo]);

  if (loading) return <Loader />;
  if (error) return <Message variant="danger">{error}</Message>;

  return (
    <>
      {errorDelete && <Message variant="danger">{errorDelete}</Message>}
      <Directory title="Customers" rows={users} placeholder="Search customers"
        searchable={u => [u.name, u.email, u._id]}
        columns={[
          ['Name', u => <><strong>{u.name}</strong><small>{u._id}</small></>],
          ['Email', u => <a href={`mailto:${u.email}`}>{u.email}</a>],
          ['Role', u => <span className="pill">{u.isAdmin ? 'Administrator' : 'Customer'}</span>],
          ['Actions', u => <Actions to={`/admin/user/${u._id}/edit`} record={u} remove={deleteHandler}/>]
        ]}/>
    </>
  );
};

export default UserListScreen;
