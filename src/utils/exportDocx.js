import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
  AlignmentType,
} from "docx";
import { saveAs } from "file-saver";
import { calculateTaskMetrics } from "./priorityUtils";
import { formatDateOnly, formatDateTime, formatDateKey } from "./dateUtils";

const createProgressBarText = (percent) => {
  const totalBlocks = 20;
  const filledBlocks = Math.round(
    (Math.min(100, Math.max(0, percent)) / 100) * totalBlocks,
  );
  const emptyBlocks = totalBlocks - filledBlocks;
  return `${"█".repeat(filledBlocks)}${"░".repeat(emptyBlocks)} ${percent.toFixed(1)}%`;
};

const getHexColor = (hex) => hex.replace("#", "").toUpperCase();

export const generateAndExportDocx = async ({
  tasks,
  reportLabel,
  nowMs = Date.now(),
}) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const overdue = tasks.filter(
    (t) => !t.completed && new Date(t.dueDate).getTime() < nowMs,
  ).length;
  const pending = total - completed - overdue;
  const completionPct =
    total > 0 ? ((completed / total) * 100).toFixed(1) : "0.0";

  // Group tasks under their assigned START DATE (ascending order)
  const groupedByStartDate = {};
  tasks.forEach((task) => {
    const key = formatDateKey(task.startDate);
    if (!groupedByStartDate[key]) {
      groupedByStartDate[key] = [];
    }
    groupedByStartDate[key].push(task);
  });

  const sortedDateKeys = Object.keys(groupedByStartDate).sort((a, b) =>
    a.localeCompare(b),
  );

  const children = [
    new Paragraph({
      text: "TaskSphere – Smart Task Management Report",
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `Report Scope: ${reportLabel}   |   `,
          bold: true,
          color: "5B21B6",
        }),
        new TextRun({
          text: `Exported: ${formatDateTime(new Date(nowMs).toISOString())}`,
          color: "475569",
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: "Note: All countdowns, statuses, priorities, and remaining-time bars are static snapshots captured at export time.",
          italics: true,
          size: 18,
          color: "64748B",
        }),
      ],
    }),
    // Summary Table
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            ["Total Tasks", String(total), "4F46E5"],
            ["Completed", String(completed), "8B5CF6"],
            ["Pending", String(pending), "3B82F6"],
            ["Overdue", String(overdue), "DC2626"],
            ["Completion", `${completionPct}%`, "10B981"],
          ].map(
            ([label, value, colorHex]) =>
              new TableCell({
                shading: { type: ShadingType.SOLID, color: "F8FAFC" },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
                  bottom: {
                    style: BorderStyle.SINGLE,
                    size: 1,
                    color: "CBD5E1",
                  },
                  left: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
                  right: {
                    style: BorderStyle.SINGLE,
                    size: 1,
                    color: "CBD5E1",
                  },
                },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: value,
                        bold: true,
                        size: 28,
                        color: colorHex,
                      }),
                    ],
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: label, size: 18, color: "475569" }),
                    ],
                  }),
                ],
              }),
          ),
        }),
      ],
    }),
    new Paragraph({ text: "", spacing: { after: 240 } }),
  ];

  if (sortedDateKeys.length === 0) {
    children.push(
      new Paragraph({
        text: "No tasks match this export filter.",
        italics: true,
        alignment: AlignmentType.CENTER,
      }),
    );
  } else {
    sortedDateKeys.forEach((dateKey) => {
      const dateTasks = groupedByStartDate[dateKey].sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
      );
      const headingLabel = `Start Date: ${formatDateOnly(dateTasks[0].startDate)}`;

      children.push(
        new Paragraph({
          text: headingLabel,
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 280, after: 140 },
          border: {
            bottom: {
              color: "6D28D9",
              space: 4,
              style: BorderStyle.SINGLE,
              size: 12,
            },
          },
        }),
      );

      dateTasks.forEach((task) => {
        const metrics = calculateTaskMetrics(task, nowMs);
        const barColorHex = getHexColor(metrics.barColor);
        const barText = createProgressBarText(metrics.progressPercent);

        const taskTable = new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  shading: { type: ShadingType.SOLID, color: "F5F3FF" },
                  borders: {
                    top: {
                      style: BorderStyle.SINGLE,
                      size: 1,
                      color: "DDD6FE",
                    },
                    bottom: {
                      style: BorderStyle.SINGLE,
                      size: 1,
                      color: "DDD6FE",
                    },
                    left: {
                      style: BorderStyle.SINGLE,
                      size: 6,
                      color: barColorHex,
                    },
                    right: {
                      style: BorderStyle.SINGLE,
                      size: 1,
                      color: "DDD6FE",
                    },
                  },
                  children: [
                    new Paragraph({
                      spacing: { before: 80, after: 60 },
                      children: [
                        new TextRun({
                          text: task.title,
                          bold: true,
                          size: 24,
                          color: "1E1B4B",
                        }),
                        new TextRun({
                          text: `   [${task.category}]`,
                          bold: true,
                          size: 18,
                          color: "6D28D9",
                        }),
                      ],
                    }),
                    ...(task.description
                      ? [
                          new Paragraph({
                            spacing: { after: 80 },
                            children: [
                              new TextRun({
                                text: task.description,
                                size: 20,
                                color: "334155",
                              }),
                            ],
                          }),
                        ]
                      : []),
                    new Paragraph({
                      spacing: { after: 40 },
                      children: [
                        new TextRun({ text: "Start: ", bold: true, size: 18 }),
                        new TextRun({
                          text: `${formatDateTime(task.startDate)}   |   `,
                          size: 18,
                        }),
                        new TextRun({ text: "Due: ", bold: true, size: 18 }),
                        new TextRun({
                          text: formatDateTime(task.dueDate),
                          size: 18,
                        }),
                      ],
                    }),
                    new Paragraph({
                      spacing: { after: 40 },
                      children: [
                        new TextRun({ text: "Status: ", bold: true, size: 18 }),
                        new TextRun({
                          text: `${metrics.status}   |   `,
                          bold: true,
                          size: 18,
                          color: barColorHex,
                        }),
                        new TextRun({
                          text: "Priority: ",
                          bold: true,
                          size: 18,
                        }),
                        new TextRun({
                          text: `${metrics.priority}   |   `,
                          bold: true,
                          size: 18,
                          color: barColorHex,
                        }),
                        new TextRun({
                          text: "Time Snapshot: ",
                          bold: true,
                          size: 18,
                        }),
                        new TextRun({ text: metrics.countdownText, size: 18 }),
                      ],
                    }),
                    new Paragraph({
                      spacing: { after: 80 },
                      children: [
                        new TextRun({
                          text: "Remaining-Time Bar: ",
                          bold: true,
                          size: 18,
                        }),
                        new TextRun({
                          text: barText,
                          font: "Consolas",
                          size: 18,
                          color: barColorHex,
                          bold: true,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });

        children.push(taskTable);
        children.push(new Paragraph({ text: "", spacing: { after: 120 } }));
      });
    });
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeDate = new Date(nowMs).toISOString().slice(0, 10);
  const fileName = `TaskSphere_Report_${reportLabel.replace(/\s+/g, "_")}_${safeDate}.docx`;

  // Use File System Access API for "Save As" to Desktop if supported, else FileSaver.js
  if ("showSaveFilePicker" in window) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [
          {
            description: "Word Document (*.docx)",
            accept: {
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                [".docx"],
            },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { success: true, method: "SaveAs", fileName };
    } catch (err) {
      if (err.name === "AbortError") {
        return { success: false, aborted: true };
      }
      // Fallback to FileSaver.js
    }
  }

  saveAs(blob, fileName);
  return { success: true, method: "FileSaver", fileName };
};
