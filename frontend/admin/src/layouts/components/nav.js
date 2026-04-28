import { NavLink } from "react-router-dom";

const menus = [
    { url: "/", text: "Dashboard" }, // Sửa chữ B viết thường
    { url: "/products", text: "Products" },
    { url: "/categories", text: "Categoties" }, // Sửa lỗi chính tả "Categocties"
    { url: "/orders", text: "Orders" },
    { url: "/users", text: "Users" },
];

export default function Nav() {
    // Tách ClassName để code sạch hơn
    const navLinkClass = ({ isActive }) => {
        const baseClass = "block py-3 px-4 rounded-lg transition-all duration-200 mb-1 font-medium";
        return isActive
            ? `${baseClass} bg-[#4880FF] text-white shadow-md` // Active: Nền xanh, chữ trắng, có bóng đổ nhẹ
            : `${baseClass} text-gray-600 hover:bg-gray-100 hover:text-[#4880FF]`; // Normal: Chữ xám, hover lên sẽ đổi màu
    };

    return (
        <div className="w-64 h-screen bg-white border-r border-gray-200">
            <ul className="mt-5 px-4">
                {menus.map((menu, index) => (
                    <li key={index}>
                        <NavLink to={menu.url} className={navLinkClass}>
                            {menu.text}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </div>
    );
}