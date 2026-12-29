import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/main.scss';
import { AuthProvider } from './context/AuthContext';
import { FridgeProvider } from './context/FridgeContext';
import GoogleAnalytics from './components/GoogleAnalytics';
import Header from './components/header';
import Footer from './components/footer';
import Home from './components/home';
import Results from './components/results';
import RecipeDetails from './components/recipeDetails';
import Register from './components/auth/Register';
import Login from './components/auth/Login';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import Profile from './components/auth/Profile';
import PublicProfile from './components/PublicProfile';
import SubmitRecipe from './components/SubmitRecipe';
import EditRecipe from './components/EditRecipe';
import RecipeApproval from './components/admin/RecipeApproval';
import UserManagement from './components/admin/UserManagement';
import AnalyticsDashboard from './components/admin/AnalyticsDashboard';
import SEOTools from './components/admin/SEOTools';
import RequireUser from './components/common/RequireUser';
import { Notice } from './components/common';

const member = (page) => <RequireUser>{page}</RequireUser>;
const admin = (page) => <RequireUser admin>{page}</RequireUser>;

function App() {
  return (
    <Router>
      <AuthProvider>
        <FridgeProvider>
          <GoogleAnalytics />
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/results/:value" element={<Results />} />
              <Route path="/result-item/:id" element={<RecipeDetails />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/profile" element={member(<Profile />)} />
              <Route path="/profile/:username" element={<PublicProfile />} />
              <Route path="/submit-recipe" element={member(<SubmitRecipe />)} />
              <Route path="/edit-recipe/:id" element={member(<EditRecipe />)} />
              <Route path="/admin/recipes" element={admin(<RecipeApproval />)} />
              <Route path="/admin/users" element={admin(<UserManagement />)} />
              <Route path="/admin/seo" element={admin(<SEOTools />)} />
              <Route path="/admin/analytics" element={admin(<AnalyticsDashboard />)} />
              <Route path="*" element={<div className="wrap section"><Notice title="There's no page here" to="/" action="Back to the kitchen" /></div>} />
            </Routes>
          </main>
          <Footer />
          <ToastContainer position="top-center" autoClose={4000} />
        </FridgeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
