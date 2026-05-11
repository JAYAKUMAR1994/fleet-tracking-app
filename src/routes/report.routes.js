import { Router } from "express";
import { getReports, exportTrips } from "../controllers/report.controller.js";

const router = Router();

router.get("/", getReports);
router.get("/trips/export", exportTrips);

export default router;
