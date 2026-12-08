import { assets } from "@/lib/assets";

export function FranchiseMockup({ cover = false }: { cover?: boolean }) {
  return (
    <div className={cover ? "aut-stage aut-stage--cover" : "aut-stage aut-stage--case"} aria-hidden="true">
      {cover && <span className="aut-wordmark">АУТ</span>}
      <div className="aut-device aut-tablet">
        <img src={assets.franchise.dashboard} alt="" width={1366} height={768} />
      </div>
      <div className="aut-device aut-phone">
        <img src={assets.franchise.phone} alt="" width={390} height={844} />
      </div>
    </div>
  );
}
