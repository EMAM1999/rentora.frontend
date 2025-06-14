import React, { useEffect, useState } from "react";

import { AuthRoute } from "./Auth";
import { AdminRoute } from "./Admin";
import { CustomerRoute } from "./Customer";
import { OwnerRoute } from "./Owner";
import { GeneralRoute } from "./General";
import { Navigate, Route, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export const ProjectRoutes = () =>
    <>
        {AuthRoute()}
        {AdminRoute()}
        {OwnerRoute()}
        {CustomerRoute()}
        {GeneralRoute()}
    </>