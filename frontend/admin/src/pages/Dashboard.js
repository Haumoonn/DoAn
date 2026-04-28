import useDashboard from "../hooks/useDashboard";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const { overview, monthly, yearly, loading } = useDashboard();

  if (loading) return <div className="p-6">Loading...</div>;

  // ===== SAFE DATA =====
  const months = monthly?.months || [];
  const revenues = monthly?.revenues || [];

  const currentMonthRevenue =
    revenues.length > 0 ? revenues[revenues.length - 1] : 0;

  const currentYear = yearly?.[0] || {};

  // ===== CHART DATA =====
  const chartData = months.map((m, i) => ({
    name: m,
    revenue: revenues[i] || 0,
  }));

  return (
    <div className="p-6 space-y-6">

      {/* ===== HEADER ===== */}
      <h1 className="text-2xl font-bold text-gray-800">
        Dashboard
      </h1>

      {/* ===== CARDS ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <Card title="Doanh thu tháng" value={currentMonthRevenue} icon="💰" />

        <Card title="Doanh thu năm" value={currentYear?.revenue || 0} icon="📈" />

        <Card title="Tổng đơn hàng" value={overview?.totalOrders || 0} icon="🧾" />

        <Card title="Khách hàng" value={overview?.totalCustomers || 0} icon="👤" />
      </div>

      {/* ===== CHART + OVERVIEW ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow border">
          <h2 className="font-bold mb-4">Doanh thu 12 tháng</h2>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Overview */}
        <div className="bg-white p-6 rounded-2xl shadow border space-y-4">
          
          <Info label="🧾 Đơn hôm nay" value={overview?.todayOrders || 0} />

          <Info 
            label="💰 Doanh thu hôm nay" 
            value={`$${(overview?.todayRevenue || 0).toLocaleString()}`} 
          />

          <Info 
            label="📦 Sản phẩm đã bán" 
            value={overview?.totalProductsSold || 0} 
          />

          <Info 
            label="📊 Tổng doanh thu" 
            value={`$${(overview?.totalRevenue || 0).toLocaleString()}`} 
          />

        </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="bg-white rounded-2xl shadow border overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="font-bold">Chi tiết theo tháng</h2>
        </div>

        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-400">
            <tr>
              <th className="px-6 py-3 text-left">Tháng</th>
              <th className="px-6 py-3 text-left">Doanh thu</th>
              <th className="px-6 py-3 text-left">Tăng trưởng</th>
            </tr>
          </thead>

          <tbody>
            {months.length === 0 ? (
              <tr>
                <td colSpan="3" className="text-center py-6 text-gray-400">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              months.map((month, index) => {
                const revenue = revenues[index] || 0;
                const prev = revenues[index - 1] || 0;

                const growth =
                  prev === 0
                    ? 0
                    : ((revenue - prev) / prev) * 100;

                return (
                  <tr key={index} className="border-t hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">{month}</td>

                    <td className="px-6 py-4">
                      ${revenue.toLocaleString()}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          growth >= 0
                            ? "bg-green-100 text-green-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {growth.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

//
// ===== COMPONENTS =====
//

function Card({ title, value = 0, icon }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow border flex justify-between items-center">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-xl font-bold mt-1">
          {value.toLocaleString()}
        </h3>
      </div>
      <div className="text-2xl">{icon}</div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold">
        {value}
      </span>
    </div>
  );
}