const cron = require("node-cron");

const Request = require("../models/Request");
const Escalation = require("../models/Escalation");
const Notification = require("../models/Notification");
const User = require("../models/User");
const SlaRule = require("../models/SlaRule");

function getSlaStatus(deadline, warningHours) {

    if (!deadline) return "Within";

    const diffHrs =
        (deadline - new Date()) /
        (1000 * 60 * 60);

    if (diffHrs <= 0) return "Overdue";

    if (diffHrs <= warningHours)
        return "Due Soon";

    return "Within";
}

cron.schedule("* * * * *", async () => {

    console.log("Running SLA Checker...");

    const requests = await Request.find();

    for (const request of requests) {

        const rule = await SlaRule.findOne({
            category: request.category,
            priority: request.priority,
        });

        const warning =
            rule?.warningThreshold || 10;

        const newStatus = getSlaStatus(
            request.deadline,
            warning
        );

        if (newStatus !== request.slaStatus) {

            request.slaStatus = newStatus;

            await request.save();

        }

        if (newStatus !== "Overdue")
            continue;

        const exists =
            await Escalation.findOne({
                request: request._id,
            });

        if (exists)
            continue;

        await Escalation.create({

            request: request._id,

            level: 1,

            message: `Request ${request.reqId} has exceeded its SLA deadline.`

        });

        const admins =
            await User.find({
                role: "Admin",
            });

        for (const admin of admins) {

            await Notification.create({

                user: admin._id,

                title: "SLA Escalation",

                message: `Request ${request.reqId} is overdue.`,

                request: request._id,

                type: "overdue",

            });

        }

    }

});