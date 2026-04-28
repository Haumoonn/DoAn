// import { Input } from "@/components/ui/input";
// import icon_tbb from "@/assets/images/icon/icon_tbb.png"
import MyAccount from "./profile";
export default function Header (){
    return (
        <header className="flex justify-between items-center py-3 px-10">
            <div className="w-2/5">
                <input placeholder="Search..." 
                className="rounded-full bg-[#D5D5D5] py-3 px-5 w-full"
                 />
            </div>
            <div className="flex item-center gap-2">
                <div>
                    {/* <img src={icon_tbb} alt="bell icon" className="w-10 h-10"/> */}
                </div>
                <MyAccount />
            </div>
        </header>
    )
}