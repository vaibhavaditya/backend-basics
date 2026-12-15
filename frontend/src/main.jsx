import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom';
import { store } from './store/index.js';
import { AuthProvider } from './Context/AuthProvider.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './Layout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Channel from './pages/Channel.jsx';
import History from './pages/History.jsx';
import Settings from './pages/Settings.jsx';
import Upload from './pages/Upload.jsx';
import Watch from './pages/Watch.jsx';
import LikedVideos from './pages/LikedVideos.jsx';

import './index.css';
  
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      <Route path="c/:username" element={<Channel />} />
      <Route element={<ProtectedRoute />}>
        <Route path="history" element={<History />} />
        <Route path="settings" element={<Settings />} />
        <Route path="upload" element={<Upload />} />
        <Route path="liked" element={<LikedVideos />} />
        <Route path="watch/:videoId" element={<Watch />} />
      </Route>
    </Route>
  )
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </Provider>
  </StrictMode>
);