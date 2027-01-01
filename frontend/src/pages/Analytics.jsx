
import { useMemo, useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell,
  LineChart, Line
} from "recharts";

import {
  Users, CalendarDays, ClipboardList,
  TrendingUp, Download, Activity
} from "lucide-react";

const monthlyData = [
  { month: "Feb", students: 90, registrations: 55 },
  { month: "Mar", students: 110, registrations: 70 },
  { month: "Apr", students: 130, registrations: 85 },
  { month: "May", students: 145, registrations: 95 },
  { month: "Jun", students: 160, registrations: 115 },
  { month: "Jul", students: 175, registrations: 125 },
  { month: "Aug", students: 190, registrations: 140 },
  { month: "Sep", students: 210, registrations: 160 },
  { month: "Oct", students: 230, registrations: 175 },
  { month: "Nov", students: 255, registrations: 200 },
  { month: "Dec", students: 285, registrations: 235 },
  { month: "Jan", students: 320, registrations: 270 }
];

const eventData = [
  { name: "Technical", value: 45 },
  { name: "Cultural", value: 25 },
  { name: "Sports", value: 20 },
  { name: "Workshops", value: 10 }
];

const COLORS = ["#E18AA5", "#D6B477", "#A83D5B", "#9B77B5"];

const periods = {
  "6 Months": 6,
  "12 Months": 12,
  "This Year": 12
};

function Analytics() {
  const [period, setPeriod] = useState("6 Months");

  const filteredData = useMemo(() => {
    return monthlyData.slice(-periods[period]);
  }, [period]);

  const stats = useMemo(() => {
    const latest = filteredData[filteredData.length - 1];
    const totalRegistrations = filteredData.reduce(
      (sum, item) => sum + item.registrations, 0
    );

    return [
      {
        title: "Total Students",
        value: latest.students.toLocaleString("en-IN"),
        change: "+12.5%",
        icon: Users
      },
      {
        title: "Total Events",
        value: period === "6 Months" ? "28" : "48",
        change: "+8.2%",
        icon: CalendarDays
      },
      {
        title: "Registrations",
        value: totalRegistrations.toLocaleString("en-IN"),
        change: "+18.4%",
        icon: ClipboardList
      },
      {
        title: "Engagement Rate",
        value: "76.8%",
        change: "+5.6%",
        icon: TrendingUp
      }
    ];
  }, [filteredData, period]);

  const downloadReport = () => {
    const headers = ["Month", "Students", "Registrations"];

    const rows = filteredData.map(item => [
      item.month,
      item.students,
      item.registrations
    ]);

    const csv = [headers, ...rows]
      .map(row => row.join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `campusflow-analytics-${period.replace(" ", "-")}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const chartTooltip = {
    contentStyle: {
      background: "#300D1E",
      border: "1px solid #81405A",
      borderRadius: "10px",
      color: "#FFF0F3",
      fontSize: "12px"
    },
    labelStyle: {
      color: "#E18AA5"
    },
    itemStyle: {
      color: "#FFF0F3"
    }
  };

  return (
    <div className="analytics-page page-content">

      <div className="analytics-header">
        <div>
          <span className="analytics-label">INSIGHTS & REPORTS</span>
          <h1>Analytics Overview</h1>
          <p>Monitor campus activity and performance.</p>
        </div>

        <div className="analytics-actions">
          <select
            value={period}
            onChange={e => setPeriod(e.target.value)}
          >
            <option>6 Months</option>
            <option>12 Months</option>
            <option>This Year</option>
          </select>

          <button onClick={downloadReport}>
            <Download size={17} />
            Export Report
          </button>
        </div>
      </div>

      {/* Statistics */}

      <div className="analytics-stats">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <div className="analytics-stat-card" key={stat.title}>
              <div className="analytics-stat-top">
                <div className="analytics-icon">
                  <Icon size={21} />
                </div>
                <span>{stat.change}</span>
              </div>

              <h2>{stat.value}</h2>
              <p>{stat.title}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}

      <div className="analytics-chart-grid">

        {/* Campus Growth */}

        <div className="analytics-card">
          <div className="analytics-card-header">
            <div>
              <h3>Campus Growth</h3>
              <p>Student growth and registrations</p>
            </div>
            <Activity color="#E18AA5" size={20} />
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={filteredData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#65283F"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                stroke="#C5A3AE"
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                stroke="#C5A3AE"
                tickLine={false}
                axisLine={false}
              />

              <Tooltip {...chartTooltip} />

              <Line
                type="monotone"
                dataKey="students"
                name="Students"
                stroke="#E18AA5"
                strokeWidth={3}
                dot={{ fill: "#E18AA5", r: 4 }}
                activeDot={{ r: 7 }}
              />

              <Line
                type="monotone"
                dataKey="registrations"
                name="Registrations"
                stroke="#D6B477"
                strokeWidth={3}
                dot={{ fill: "#D6B477", r: 4 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>

          <div className="chart-legend">
            <span>● Students</span>
            <span>● Registrations</span>
          </div>
        </div>

        {/* Event Distribution */}

        <div className="analytics-card">
          <h3>Event Distribution</h3>
          <p>Registrations by event category</p>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={eventData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={4}
              >
                {eventData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip {...chartTooltip} />
            </PieChart>
          </ResponsiveContainer>

          <div className="event-legend">
            {eventData.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i style={{ background: COLORS[index] }} />
                  {item.name}
                </span>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Monthly Registrations */}

      <div className="analytics-card analytics-bar-card">
        <h3>Monthly Registrations</h3>
        <p>Event participation across the campus</p>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={filteredData}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#65283F"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              stroke="#C5A3AE"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              stroke="#C5A3AE"
              tickLine={false}
              axisLine={false}
            />

            <Tooltip {...chartTooltip} />

            <Bar
              dataKey="registrations"
              name="Registrations"
              fill="#E18AA5"
              radius={[7, 7, 0, 0]}
              maxBarSize={45}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default Analytics;
