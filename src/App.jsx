import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../firebase/AuthContext";
import ProtectedRoute from "../firebase/ProtectedRoute";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Orders from "./pages/Orders";
import CreateOrder from "./pages/CreateOrder";
import EditOrder from "./pages/EditOrder";
import Submitted from "./pages/Submitted";
import Chat from "./pages/Chat";
import ChatThread from "./pages/ChatThread";
import OrderDetails from "./pages/OrderDetails";
import Report from "./pages/Report";
import RecurringReport from "./pages/RecurringReport";
import Settings from "./pages/Settings";

import "./css/global.css";

const signedIn = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* public routes */}
                    <Route path="/" element={<Login />} />

                    {/* protected routes */}
                    <Route path="/home" element={signedIn(<Home />)} />
                    <Route path="/orders" element={signedIn(<Orders />)} />
                    <Route path="/orders/:orderId" element={signedIn(<OrderDetails />)} />
                    <Route path="/orders/:orderId/edit" element={signedIn(<EditOrder />)} />
                    <Route path="/chat" element={signedIn(<Chat />)} />
                    <Route path="/chat/:orderId" element={signedIn(<ChatThread />)} />
                    <Route path="/create-order" element={signedIn(<CreateOrder />)} />
                    <Route path="/report-issue" element={signedIn(<Report />)} />
                    <Route path="/report-recurring-issue" element={signedIn(<RecurringReport />)} />
                    <Route path="/submitted/:orderId" element={signedIn(<Submitted />)} />
                    <Route path="/settings" element={signedIn(<Settings />)} />

                    {/* old addresses still work */}
                    <Route path="/pending-orders" element={<Navigate to="/orders?status=pending" replace />} />
                    <Route path="/upcoming-orders" element={<Navigate to="/orders?status=upcoming" replace />} />
                    <Route path="/past-orders" element={<Navigate to="/orders?status=past" replace />} />
                    <Route path="/order-details" element={<Navigate to="/orders" replace />} />
                    <Route path="*" element={<Navigate to="/home" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
