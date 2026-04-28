  import Header from "./components/Header";
  import SiteBar from "./components/SiteBar";
  import { Outlet } from "react-router-dom";

  export default function MainLayouts() {
    return (
      <div className="flex min-h-screen">
        {/* 1. Sidebar - Đảm bảo có chiều rộng cố định hoặc linh hoạt */}
        <aside className="sticky top-0 h-screen">
          <SiteBar />
        </aside>

        {/* 2. Khu vực nội dung chính */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header - Nên cố định hoặc nằm trên cùng */}
          <Header />

          {/* 3. Nội dung thay đổi (Outlet) */}
          <main className="flex-1 bg-[#F5F6FA] p-6 overflow-y-auto">
            <div className="max-w-[1600px] mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    );
  }