import { IS_DEMO } from "@/config/dataSource";
import PostNatalLogsPreview from "./PostNatalLogs.preview";

export default function PostNatalLogs() {
  return IS_DEMO ? <PostNatalLogsPreview /> : <PostNatalLogsPreview />;
}
