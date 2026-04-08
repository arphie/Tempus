import React from "react";
import DashboardClient from "@/components/Timetracker/DashboardClient";
import { redirect } from "next/navigation";

import {
  fetchSlimCompanies,
  isTokenOlderThan12Hours,
} from "@/lib/data/company";
import { fetchProjectsByCompanyIds } from "@/lib/data/project";
import { getUserToken } from "@/lib/data/user-module";

const DashboardPage = async ({ searchParams }: any) => {
  const params = await searchParams;

  const clientId = params.client_id;
  const responseType = params.response_type;
  const redirectUri = params.redirect_uri;

  if (responseType) {
    console.log("====== responseType ========");
    console.log(responseType);
    const cookieStore = await import("next/headers").then((mod) =>
      mod.cookies(),
    );
    const token = cookieStore.get("authToken")?.value;

    redirect(redirectUri + "#token=" + token);
  }

  // Fetch initial projects for the company
  if (await isTokenOlderThan12Hours()) {
    redirect("/logout");
  }

  const companies = await fetchSlimCompanies(1, 100);
  let projects: any = [];

  if (companies && companies.length > 0) {
    // Convert company IDs to a comma-separated string
    const companyIds = companies.map((c: any) => c.id).join(",");
    // Fetch projects based on the company IDs
    projects = await fetchProjectsByCompanyIds(companyIds);
  }

  return <DashboardClient companies={companies} projects={projects} />;
};

export default DashboardPage;
