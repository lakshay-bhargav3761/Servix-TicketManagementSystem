import {
  FilePlus2,
  UserCheck,
  RefreshCw,
  CheckCircle2,
  MessageSquare,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getActivity } from "../api/activityApi";


export default function RequestDetailsModal({
  request,
  onClose,
}) {
  const [previewImage, setPreviewImage] = useState(null);
  const [activities, setActivities] = useState([]);
  useEffect(() => {
  if (!request) return;
    console.log("Request:", request);
  console.log("Request ID:", request._id);

  const loadActivity = async () => {
    try {
      const res = await getActivity(request._id);
      setActivities(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  loadActivity();
}, [request]);
const getActivityIcon = (action) => {
  switch (action) {
    case "Request Created":
      return <FilePlus2 size={18} className="text-blue-600" />;

    case "Assigned":
      return <UserCheck size={18} className="text-orange-500" />;

    case "Status Updated":
      return <RefreshCw size={18} className="text-purple-600" />;

    case "Resolution Notes Added":
      return <MessageSquare size={18} className="text-indigo-600" />;

    case "Request Resolved":
      return <CheckCircle2 size={18} className="text-green-600" />;

    default:
      return <FilePlus2 size={18} className="text-gray-500" />;
  }
};

const getInitials = (name) => {
  if (!name) return "S";

  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
};

  if (!request) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        onClick={onClose}
      >
<div
  className="w-full max-w-4xl max-h-[90vh] rounded-xl bg-white shadow-2xl flex flex-col overflow-hidden"
  onClick={(e) => e.stopPropagation()}
>         
    
       <div className="flex items-center justify-between border-b px-6 py-5 bg-white">

  <h2 className="text-2xl font-bold">
    Request Details
  </h2>

<button
  onClick={onClose}
  className="flex h-10 w-10 items-center justify-center rounded-full text-2xl text-gray-500 transition hover:bg-red-50 hover:text-red-600"
  title="Close"
>
  ✕
</button>

</div>
<div className="flex-1 overflow-y-auto px-6 py-6">

          {/* General Information */}

          <div className="grid grid-cols-2 gap-4">

            <div>
              <b>Request ID</b>
              <p>{request.reqId}</p>
            </div>

            <div>
              <b>Created By</b>
              <p>{request.user?.name}</p>
            </div>

            <div>
              <b>Assigned To</b>
              <p>
                {request.assignedTo?.name ||
                  "Not Assigned"}
              </p>
            </div>

            <div>
              <b>Category</b>
              <p>{request.category}</p>
            </div>

            <div>
              <b>Priority</b>
              <p>{request.priority}</p>
            </div>

            <div>
              <b>Status</b>
              <p>{request.status}</p>
            </div>

            <div>
              <b>Response Status</b>
              <p>{request.slaStatus}</p>
            </div>

            <div>
              <b>Deadline</b>
              <p>
                {new Date(
                  request.deadline
                ).toLocaleString()}
              </p>
            </div>

          </div>

          <hr className="my-6" />

          <h3 className="font-semibold">
            Description
          </h3>

          <p className="mb-5">
            {request.description}
          </p>
          <hr className="my-6" />
          

<div className="mb-6 flex items-center justify-between">

  <h3 className="text-xl font-semibold">
    Activity Timeline
  </h3>

  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
    {activities.length} Events
  </span>

</div>

<div className="relative ml-4 border-l-2 border-gray-200 pl-8">

  {activities.length === 0 ? (

    <p className="text-gray-500">
      No activity available.
    </p>

  ) : (

    activities.map((activity) => (

      <div
        key={activity._id}
        className="relative mb-8"
      >

       <div className="absolute -left-[48px] top-0 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white shadow">
  {getActivityIcon(activity.action)}
</div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">

          <div className="flex justify-between">

            <h4 className="font-semibold">
              {activity.action}
            </h4>

            <span className="text-xs text-gray-500">
              {new Date(activity.createdAt).toLocaleString()}
            </span>

          </div>

          <p className="mt-2 text-sm text-gray-600">
            {activity.details}
          </p>

         <div className="mt-4 flex items-center gap-3">

  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">
    {getInitials(activity.performedBy?.name)}
  </div>

  <div>
    <p className="text-sm font-semibold">
      {activity.performedBy?.name || "System"}
    </p>
  </div>

</div>
        </div>

      </div>

    ))

  )}

</div>

          <h3 className="font-semibold">
            Resolution Notes
          </h3>

          <p className="mb-5 rounded-lg border bg-gray-50 p-3">
            {request.resolutionNotes ||
              "No notes yet"}
          </p>

          <h3 className="font-semibold mb-3">
            Attachments
          </h3>

          <div className="flex flex-wrap gap-4">

            {request.attachments?.length ? (

              request.attachments.map(
                (image, index) => (

                  <img
                    key={index}
                    src={`http://localhost:5000${image}`}
                    alt=""
                    className="h-28 w-28 cursor-pointer rounded-lg border object-cover transition hover:scale-105 hover:shadow-lg"
                    onClick={() =>
                      setPreviewImage(
                        `http://localhost:5000${image}`
                      )
                    }
                  />

                )
              )

            ) : (

              <p className="text-gray-500">
                No attachments
              </p>

            )}

         </div>
        </div>
         </div>
      


      </div>
    

      {/* Image Preview */}

      {previewImage && (

        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-6"
          onClick={() =>
            setPreviewImage(null)
          }
        >
          <div
            className="max-w-5xl"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <img
              src={previewImage}
              alt=""
              className="max-h-[80vh] rounded-xl"
            />

            <div className="mt-5 flex justify-center gap-4">

            <button
  className="btn-primary"
  onClick={async () => {
    try {
      const response = await fetch(previewImage);
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = previewImage.split("/").pop();

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
    }
  }}
>
  Download
</button>

              <button
                className="btn-secondary"
                onClick={() =>
                  setPreviewImage(null)
                }
              >
                Close
              </button>

            </div>
          </div>
        </div>

      )}
    </>
  );
}