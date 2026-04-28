// import Logo from "@/assets/images/Logo.jpg"
import { Link } from "react-router-dom"
import Nav from "./nav"
import Logo from "../../assets/Logo.png"

export default function SiteBar (){
    return (
        <aside className="w-62.5 pg-white py-10">
            <div className="text-center">
                <Link to="/">
                    <img 
                        src={Logo} 
                        alt="Logo" 
                        className="w-20 h-auto block mx-auto mb-4 rounded-full shadow-sm" 
                        />
                    <h2 className="text-2xl font-bold text-gray-800 mt-2">
                        Hải sản Khô
                    </h2>
                </Link>
            </div>
            <Nav />
            <hr />
        </aside>
    )
}