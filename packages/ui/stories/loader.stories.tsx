import { Loader } from "../src/loader";
import { Spinner } from "../src/spinner";

export default {
  title: "Primitives/Loader",
  component: Loader,
};

export function PageDefault() {
  return (
    <div className="w-96">
      <Loader fullPage={false} message="Loading dashboard..." />
    </div>
  );
}

export function InlineSpinner() {
  return (
    <div className="flex items-center gap-3">
      <Spinner height={16} width={16} />
      <Spinner height={24} width={24} />
      <Spinner height={32} width={32} />
    </div>
  );
}

export function Overlay() {
  return <Loader message="Generating JD..." overlay />;
}
