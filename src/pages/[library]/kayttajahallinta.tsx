/** @jsxRuntime classic */
/** @jsx jsx */
import { jsx } from "theme-ui";
import * as React from "react";
import { NextPage, GetStaticPaths, GetStaticProps } from "next";
import LayoutPage from "components/LayoutPage";
import withAppProps, { AppProps } from "dataflow/withAppProps";
import BreadcrumbBar from "components/BreadcrumbBar";
import { useTranslation } from "next-i18next";
import AuthProtectedRoute from "auth/AuthProtectedRoute";
import PageTitle from "components/PageTitle";
import { PasskeyCreate } from "auth/PasskeyCreate";
import Button from "components/Button";
import FormInput from "components/form/FormInput";
import asStrictComponentType from "utils/asStrictComponentType";
import Select from "components/Select";
import { useRouter } from "next/router";

const StrictFormInput = asStrictComponentType(FormInput);

type Dependent = {
  index: number;
  firstName: string;
  lastName: string;
};

const SettingsPage: NextPage<AppProps> = ({ library, error }) => {
  const { t } = useTranslation();
  const { locale } = useRouter();
  const [inviteFormOpen, setInviteFormOpen] = React.useState(false);
  const [dependents, setDependents] = React.useState<Dependent[]>([]);
  const [selectedDependent, setSelectedDependent] = React.useState("");
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [isLoadingDependents, setIsLoadingDependents] = React.useState(false);
  const [dependentsError, setDependentsError] = React.useState("");
  const [dependentsFetched, setDependentsFetched] = React.useState(false);
  const [isSendingInvite, setIsSendingInvite] = React.useState(false);
  const [inviteError, setInviteError] = React.useState("");
  const [inviteSent, setInviteSent] = React.useState(false);

  const fetchDependents = async () => {
    setIsLoadingDependents(true);
    setDependentsError("");
    setSelectedDependent("");
    setDependentsFetched(false);
    setInviteError("");
    setInviteSent(false);
    try {
      const response = await fetch("/api/dependents");
      const result = await response.json();
      if (!response.ok || !Array.isArray(result.items)) {
        throw new Error(result.message || "Could not retrieve dependents.");
      }
      setDependents(result.items);
      setDependentsFetched(true);
    } catch {
      setDependents([]);
      setDependentsError(t("settingsPage.dependentsFetchError"));
    } finally {
      setIsLoadingDependents(false);
    }
  };

  const closeInviteForm = () => {
    setInviteFormOpen(false);
    setDependents([]);
    setSelectedDependent("");
    setInviteEmail("");
    setDependentsError("");
    setDependentsFetched(false);
    setInviteError("");
    setInviteSent(false);
  };

  const sendInvite = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSendingInvite(true);
    setInviteError("");
    setInviteSent(false);
    try {
      const response = await fetch("/api/dependents/invite", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          index: Number(selectedDependent),
          email: inviteEmail.trim(),
          locale: locale ?? "fi"
        })
      });
      if (!response.ok) throw new Error("Invitation request failed.");
      setDependents([]);
      setSelectedDependent("");
      setInviteEmail("");
      setDependentsError("");
      setDependentsFetched(false);
      setInviteFormOpen(false);
      setInviteSent(true);
    } catch {
      setInviteError(t("settingsPage.inviteDependentError"));
    } finally {
      setIsSendingInvite(false);
    }
  };

  return (
    <LayoutPage library={library} error={error}>
      <BreadcrumbBar currentLocation={t("settingsPage.title")} />
      <AuthProtectedRoute>
        <section>
          <PageTitle>{t("passkeyCreate.passkeyRegistrationButton")}</PageTitle>
          <div sx={{ px: [3, 5], mt: [0, 0, -4], pt: 2 }}>
            <p>
              {t("settingsPage.passkeyDescription")}{" "}
              <a href={t("settingsPage.passkeyInstructionsHref")}>
                {t("settingsPage.instructionsLink")}
              </a>
            </p>
            <div
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid",
                borderColor: "ui.ekirjastogreen",
                borderRadius: "button",
                p: 1,
                mb: 4,
                "& button": { mr: 0 }
              }}
            >
              <PasskeyCreate />
            </div>
          </div>
        </section>
        <div
          role="separator"
          sx={{
            height: "1px",
            backgroundColor: "ui.gray.light",
            mx: [3, 5],
            my: 4
          }}
        />
        <section>
          <PageTitle>{t("settingsPage.inviteDependentTitle")}</PageTitle>
          <div sx={{ px: [3, 5], mt: [0, 0, -4], pt: 2 }}>
            <p>
              {t("settingsPage.inviteDependentDescription")}{" "}
              <a href={t("settingsPage.dependentInstructionsHref")}>
                {t("settingsPage.instructionsLink")}
              </a>
            </p>
            <div
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid",
                borderColor: "ui.ekirjastogreen",
                borderRadius: "button",
                p: 1,
                mb: 4
              }}
            >
              <Button
                variant="ghost"
                color="ui.black"
                aria-expanded={inviteFormOpen}
                aria-controls="dependent-invite-form"
                onClick={() => {
                  setInviteSent(false);
                  setInviteFormOpen(true);
                }}
              >
                {t("settingsPage.inviteDependentButton")}
              </Button>
            </div>
            {!inviteFormOpen && inviteSent && (
              <p role="status">{t("settingsPage.inviteDependentSuccess")}</p>
            )}
            {inviteFormOpen && (
              <form
                id="dependent-invite-form"
                onSubmit={sendInvite}
                sx={{ maxWidth: 480, mt: 3 }}
              >
                <Button
                  type="button"
                  onClick={fetchDependents}
                  disabled={isLoadingDependents}
                >
                  {isLoadingDependents
                    ? t("settingsPage.loadingDependents")
                    : t("settingsPage.fetchDependents")}
                </Button>
                {dependentsError && (
                  <p role="alert">{t("settingsPage.dependentsFetchError")}</p>
                )}
                {dependentsFetched && dependents.length === 0 && (
                  <p role="status">{t("settingsPage.noDependentsFound")}</p>
                )}
                <div sx={{ my: 3 }}>
                  <label
                    htmlFor="dependent-select"
                    sx={{ display: "block", mb: 1, fontSize: "-1" }}
                  >
                    {t("settingsPage.selectDependent")}
                  </label>
                  <Select
                    id="dependent-select"
                    value={selectedDependent}
                    onChange={event => {
                      setSelectedDependent(event.target.value);
                      setInviteSent(false);
                      setInviteError("");
                    }}
                    disabled={dependents.length === 0}
                    required
                  >
                    <option value="">
                      {dependents.length === 0
                        ? dependentsFetched
                          ? t("settingsPage.noDependentsFound")
                          : t("settingsPage.noDependentsLoaded")
                        : t("settingsPage.selectDependent")}
                    </option>
                    {dependents.map(dependent => (
                      <option key={dependent.index} value={dependent.index}>
                        {dependent.firstName} {dependent.lastName}
                      </option>
                    ))}
                  </Select>
                </div>
                <StrictFormInput
                  name="dependent-invite-email"
                  label={t("settingsPage.inviteEmailLabel")}
                  helpText={t("settingsPage.inviteEmailHelp")}
                  type="email"
                  value={inviteEmail}
                  onChange={event => {
                    setInviteEmail(event.target.value);
                    setInviteSent(false);
                    setInviteError("");
                  }}
                  required
                />
                {inviteError && <p role="alert">{inviteError}</p>}
                <Button
                  type="submit"
                  disabled={
                    !selectedDependent || !inviteEmail || isSendingInvite
                  }
                >
                  {isSendingInvite
                    ? t("settingsPage.sendingInvite")
                    : t("settingsPage.inviteDependentSubmit")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  color="ui.black"
                  sx={{ ml: 2 }}
                  onClick={closeInviteForm}
                >
                  {t("settingsPage.inviteDependentCancel")}
                </Button>
              </form>
            )}
          </div>
        </section>
        <div
          role="separator"
          sx={{
            height: "1px",
            backgroundColor: "ui.gray.light",
            mx: [3, 5],
            my: 4
          }}
        />
      </AuthProtectedRoute>
    </LayoutPage>
  );
};

export const getStaticProps: GetStaticProps = withAppProps();

export const getStaticPaths: GetStaticPaths = async () => {
  return {
    paths: [],
    fallback: true
  };
};

export default SettingsPage;
