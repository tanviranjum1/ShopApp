import React from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect, Link } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Icon from './components/Icon';
import { AccountLayout, MobileNav, PrivateRoute, RouteEffects } from './components/Navigation';
import { PreferencesProvider } from './context/Preferences';
import HomeScreen from './screens/HomeScreen';
import ProductScreen from './screens/ProductScreen';
import CartScreen from './screens/CartScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ProfileScreen from './screens/ProfileScreen';
import ShippingScreen from './screens/ShippingScreen';
import PaymentScreen from './screens/PaymentScreen';
import PlaceOrderScreen from './screens/PlaceOrderScreen';
import OrderScreen from './screens/OrderScreen';
import UserListScreen from './screens/UserListScreen';
import UserEditScreen from './screens/UserEditScreen';
import ProductListScreen from './screens/ProductListScreen';
import ProductEditScreen from './screens/ProductEditScreen';
import OrderListScreen from './screens/OrderListScreen';
import DashboardScreen, { OrdersScreen } from './screens/DashboardScreen';
import SavedScreen from './screens/SavedScreen';

const NotFound = () => <section className="empty-state"><Icon name="search" size={36} /><p className="eyebrow">404 · PAGE NOT FOUND</p><h1>A little off the circuit.</h1><p>That page does not exist. Your next upgrade is back in the shop.</p><Link to="/" className="btn btn-primary">Back to the shop <Icon name="arrow" size={16} /></Link></section>;

export default function App() {
  return <PreferencesProvider><Router><RouteEffects /><Header /><main id="main-content" className="site-main site-container" tabIndex={-1}><AccountLayout><Switch>
    <Route exact path="/" component={HomeScreen} />
    <Route exact path="/search/:keyword/page/:pageNumber" component={HomeScreen} />
    <Route exact path="/search/:keyword" component={HomeScreen} />
    <Route exact path="/page/:pageNumber" component={HomeScreen} />
    <Route path="/product/:id" component={ProductScreen} />
    <Route path="/cart/:id?" component={CartScreen} />
    <Route path="/login" component={LoginScreen} />
    <Route path="/register" component={RegisterScreen} />
    <Route path="/saved" component={SavedScreen} />
    <PrivateRoute exact path="/dashboard" component={DashboardScreen} />
    <PrivateRoute exact path="/orders" component={OrdersScreen} />
    <PrivateRoute path="/profile" component={ProfileScreen} />
    <PrivateRoute path="/shipping" component={ShippingScreen} />
    <PrivateRoute path="/payment" component={PaymentScreen} />
    <PrivateRoute path="/placeorder" component={PlaceOrderScreen} />
    <PrivateRoute path="/order/:id" component={OrderScreen} />
    <PrivateRoute admin exact path="/admin" component={() => <Redirect to="/admin/dashboard" />} />
    <PrivateRoute admin path="/admin/dashboard" component={DashboardScreen} />
    <PrivateRoute admin path="/admin/userlist" component={UserListScreen} />
    <PrivateRoute admin path="/admin/user/:id/edit" component={UserEditScreen} />
    <PrivateRoute admin path="/admin/product/:id/edit" component={ProductEditScreen} />
    <PrivateRoute admin exact path="/admin/productlist/:pageNumber?" component={ProductListScreen} />
    <PrivateRoute admin path="/admin/orderlist" component={OrderListScreen} />
    <PrivateRoute admin path="/admin/order/:id" component={OrderScreen} />
    <Route component={NotFound} />
  </Switch></AccountLayout></main><Footer /><MobileNav /></Router></PreferencesProvider>;
}
