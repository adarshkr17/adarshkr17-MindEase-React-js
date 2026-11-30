import { Link as ReactRouterLink } from "react-router-dom";

export default function RouterLink({ href, to, ...props }) {
  return <ReactRouterLink to={to || href || "/"} {...props}/>;
}
