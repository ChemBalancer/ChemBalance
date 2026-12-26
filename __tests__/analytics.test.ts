import {analyticsAllowed,track} from "../lib/analytics";
describe("analytics gating",()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,"window");
 const mock=(hostname:string,choice:string|null)=>{
   const gtag=jest.fn();
   Object.defineProperty(globalThis,"window",{value:{location:{hostname},localStorage:{getItem:()=>choice},gtag},configurable:true});
   return gtag;
 };
 afterEach(()=>{if(original)Object.defineProperty(globalThis,"window",original);else delete (globalThis as any).window;});
 test("local preview never sends production events",()=>{const g=mock("localhost","allow");expect(analyticsAllowed()).toBe(false);track("hint_requested",{mode:"daily"});expect(g).not.toHaveBeenCalled();});
 test("production requires opt-in",()=>{const g=mock("chemometry.io","deny");track("hint_requested",{mode:"daily"});expect(g).not.toHaveBeenCalled();});
 test("consenting production visitor sends event",()=>{const g=mock("chemometry.io","allow");track("hint_requested",{mode:"daily"});expect(g).toHaveBeenCalledWith("event","hint_requested",{mode:"daily"});});
});
