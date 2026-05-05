import { useEffect, useState } from "react";
import {
  getOverview,
  getRevenueByMonth,
  getRevenueByYear,
  getTodayProducts
} from "../services/dashboardService";

export default function useDashboard() {
  const [overview, setOverview] = useState(null);
  const [todayProducts, setTodayProducts] = useState([]);
  const [monthly, setMonthly] = useState(null);
  const [yearly, setYearly] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ov, mo, ye, tp] = await Promise.all([
          getOverview(),
          getRevenueByMonth(),
          getRevenueByYear(),
          getTodayProducts()
        ]);

        setOverview(ov.data.data);
        setMonthly(mo.data.data);
        setYearly(ye.data.data);
        setTodayProducts(tp.data.data || []);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { overview, monthly, yearly, todayProducts, loading };
}