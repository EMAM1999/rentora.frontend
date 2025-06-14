import React from "react";

import { Route } from "react-router-dom";
import { Home } from "../pages/shared/Home";
import { StoreDetail } from "../pages/shared/StoreDetail";
import { Stores } from "../pages/shared/Stores";
import { Error } from "../pages/shared/Error";
import { MapView } from "../pages/shared/MapView";

export const GeneralRoute = () =>
    <>
        <Route path="/" element={<Home />} />
        <Route path="/*" element={<Error />} />
        <Route path="/stores" element={<Stores />} />
        <Route path="/stores/:id" element={<StoreDetail />} />
        <Route path="/stores" element={<Stores />} />
        <Route path="/stores/:id" element={<StoreDetail />} />
        <Route path="/map" element={<MapView />} />
    </>
