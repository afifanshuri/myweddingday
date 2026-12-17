import { SERVICE_ID } from "@/config/serviceCriteria";
import {
  GiAmpleDress,
  GiFamilyHouse,
  GiForkKnifeSpoon,
  GiLipstick,
  GiPhotoCamera,
  GiSofa,
} from "react-icons/gi";

export default function ServiceTitleSection({
  currentServiceId,
  serviceName,
  className = " ",
}: {
  currentServiceId: number;
  serviceName: string;
  className: string;
}) {
  const retrieveServiceIcon = (id: number) => {
    switch (id) {
      case SERVICE_ID.VENUE:
        return <GiFamilyHouse className="text-[50px]" />;
      case SERVICE_ID.PELAMIN:
        return <GiSofa className="text-[50px]" />;
      case SERVICE_ID.CATERING:
        return <GiForkKnifeSpoon className="text-[50px]" />;
      case SERVICE_ID.PHOTOGRAPHER:
        return <GiPhotoCamera className="text-[50px]" />;
      case SERVICE_ID.MUA:
        return <GiLipstick className="text-[50px]" />;
      case SERVICE_ID.CLOTHING:
        return <GiAmpleDress className="text-[50px]" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-row gap-4 justify-items-center">
      {retrieveServiceIcon(currentServiceId)}
      <h1 id="planner-step-heading" tabIndex={-1} className={`text-[30px] font-normal outline-none ${className}`}>
        {serviceName}
      </h1>
    </div>
  );
}
