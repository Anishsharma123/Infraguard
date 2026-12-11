
const eventExplanations = {
  // ================================================
  // SECURITY - AUTHENTICATION
  // ================================================

  "Security:4624": {
    title: "Successful Login",
    summary: "A user successfully authenticated to this Windows system.",
    whyItMatters: "An unfamiliar account, device or login time could indicate unauthorized access.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Verify the account owner performed this login.",
      "Check the source IP address or workstation.",
      "Review the login type and time.",
      "Look for unusual failed login attempts before this login."
    ]
  },

  "Security:4625": {
    title: "Failed Login Attempt",
    summary: "Someone attempted to log in, but Windows rejected the credentials.",
    whyItMatters: "Repeated failures may indicate password guessing or an unauthorized access attempt.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the account involved.",
      "Check the source IP address or workstation.",
      "Look for repeated failures from the same source.",
      "Check whether a successful login followed these attempts."
    ]
  },

  "Security:4634": {
    title: "User Logged Off",
    summary: "A user's Windows logon session ended.",
    whyItMatters: "This helps administrators understand when user sessions begin and end.",
    risk: "Informational",
    riskColor: "blue",
    actions: [
      "Verify the account and session.",
      "Compare the event with the corresponding successful login.",
      "Investigate only if the session activity was unexpected."
    ]
  },

  "Security:4647": {
    title: "User Initiated Logoff",
    summary: "A user initiated the logoff process.",
    whyItMatters: "This provides visibility into normal user session activity.",
    risk: "Informational",
    riskColor: "blue",
    actions: [
      "Verify the account if the logoff is unexpected.",
      "Compare it with related login activity."
    ]
  },

  "Security:4648": {
    title: "Explicit Credentials Used",
    summary: "A process attempted to log in using credentials explicitly supplied by the user or process.",
    whyItMatters: "This can occur with Run As, scheduled tasks and administrative tools. Unexpected use may deserve investigation.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the account whose credentials were used.",
      "Check the process and source workstation.",
      "Verify whether the activity was expected."
    ]
  },

  "Security:4672": {
    title: "Special Privileges Assigned",
    summary: "A user logged in with special system privileges.",
    whyItMatters: "Privileged access allows sensitive administrative operations. Unexpected privileged logins should be investigated.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the account receiving the privileges.",
      "Verify whether the login was expected.",
      "Check the source workstation and login time.",
      "Investigate unfamiliar accounts or locations."
    ]
  },

  "Security:4771": {
    title: "Kerberos Authentication Failed",
    summary: "A Kerberos pre-authentication attempt failed on the domain controller.",
    whyItMatters: "This may result from an incorrect password, clock problems or suspicious authentication attempts.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the account involved.",
      "Check the client IP address.",
      "Review nearby authentication failures.",
      "Check whether the domain controller and client clocks are synchronized."
    ]
  },

  "Security:4776": {
    title: "NTLM Credential Validation",
    summary: "Windows attempted to validate account credentials using NTLM authentication.",
    whyItMatters: "Repeated failed validation attempts or unexpected NTLM usage may indicate authentication problems or suspicious activity.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the account being authenticated.",
      "Check the workstation involved.",
      "Review the validation result.",
      "Investigate repeated failures."
    ]
  },

  // ================================================
  // SECURITY - ACCOUNT MANAGEMENT
  // ================================================

  "Security:4720": {
    title: "User Account Created",
    summary: "A new user account was created in Windows or Active Directory.",
    whyItMatters: "Unauthorized accounts can be used to gain or maintain access to an organization.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the newly created account.",
      "Check who created it.",
      "Verify that account creation was approved.",
      "Review its group memberships and permissions."
    ]
  },

  "Security:4722": {
    title: "User Account Enabled",
    summary: "A previously disabled user account was enabled.",
    whyItMatters: "Re-enabling an account restores its ability to authenticate. Unexpected changes can restore access to an unauthorized user.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the account that was enabled.",
      "Check who performed the action.",
      "Verify the business reason for enabling it.",
      "Review its permissions."
    ]
  },

  "Security:4723": {
    title: "Password Change Attempt",
    summary: "An attempt was made to change an account's password.",
    whyItMatters: "Password changes are normal, but unexpected attempts can indicate account misuse.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the account involved.",
      "Check whether the password change was successful.",
      "Verify the activity with the account owner if necessary."
    ]
  },

  "Security:4724": {
    title: "Password Reset Attempt",
    summary: "An attempt was made to reset an account's password.",
    whyItMatters: "Password resets can restore access to accounts. Unauthorized resets may allow someone else to take control of an account.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the account whose password was reset.",
      "Identify who performed the reset.",
      "Verify that the reset was authorized.",
      "Review subsequent login activity."
    ]
  },

  "Security:4725": {
    title: "User Account Disabled",
    summary: "A user account was disabled.",
    whyItMatters: "Disabling accounts is a normal administrative operation, but unauthorized changes can disrupt access.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the disabled account.",
      "Check who performed the action.",
      "Verify that the change was authorized.",
      "Review whether important services depend on this account."
    ]
  },

  "Security:4726": {
    title: "User Account Deleted",
    summary: "A user account was deleted from Windows or Active Directory.",
    whyItMatters: "Unexpected account deletion can disrupt operations or indicate unauthorized administration.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the deleted account.",
      "Check who performed the deletion.",
      "Verify that the deletion was authorized.",
      "Check whether the account belonged to important services or groups."
    ]
  },

  "Security:4738": {
    title: "User Account Modified",
    summary: "A user account's properties were changed.",
    whyItMatters: "Changes to account properties can affect identity, access and security settings.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the modified account.",
      "Check which properties changed.",
      "Identify who performed the modification.",
      "Verify that the changes were authorized."
    ]
  },

  "Security:4740": {
    title: "User Account Locked Out",
    summary: "Windows locked an account after it reached the configured failed-login threshold.",
    whyItMatters: "Repeated lockouts may indicate password guessing, forgotten passwords or outdated stored credentials.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the locked account.",
      "Find the computer responsible for the lockout, if available.",
      "Review nearby failed login events.",
      "Verify the activity before unlocking the account."
    ]
  },

  "Security:4767": {
    title: "User Account Unlocked",
    summary: "A previously locked user account was unlocked.",
    whyItMatters: "Unlocking restores the account's ability to authenticate. Unexpected unlocks should be reviewed.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the unlocked account.",
      "Check who performed the unlock.",
      "Verify that the action was authorized.",
      "Review subsequent login attempts."
    ]
  },

  // ================================================
  // SECURITY - GROUP AND PRIVILEGE MANAGEMENT
  // ================================================

  "Security:4728": {
    title: "Member Added to Global Security Group",
    summary: "An account was added to a security-enabled global group.",
    whyItMatters: "Group membership controls access to resources. Membership in Domain Admins can grant extensive domain privileges.",
    risk: "Potentially high",
    riskColor: "red",
    actions: [
      "Identify the account that was added.",
      "Identify the group receiving the new member.",
      "Check who performed the change.",
      "Verify that the membership change was authorized."
    ]
  },

  "Security:4729": {
    title: "Member Removed from Global Security Group",
    summary: "An account was removed from a security-enabled global group.",
    whyItMatters: "Removing membership changes the account's access permissions and may affect important services.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the removed account.",
      "Check which group was affected.",
      "Verify who performed the change.",
      "Confirm that the removal was authorized."
    ]
  },

  "Security:4732": {
    title: "Member Added to Local Security Group",
    summary: "An account was added to a security-enabled local group.",
    whyItMatters: "Local group membership can grant additional permissions on a computer. Adding an account to Administrators is particularly sensitive.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the account that was added.",
      "Check which local group was modified.",
      "Verify who performed the change.",
      "Review whether the new permissions are appropriate."
    ]
  },

  "Security:4733": {
    title: "Member Removed from Local Security Group",
    summary: "An account was removed from a security-enabled local group.",
    whyItMatters: "This changes the account's local permissions and may affect access to the computer.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the removed account.",
      "Check which local group was affected.",
      "Verify who performed the change."
    ]
  },

  // ================================================
  // SECURITY - SYSTEM AND AUDIT CHANGES
  // ================================================

  "Security:4688": {
    title: "New Process Created",
    summary: "Windows recorded the creation of a new process.",
    whyItMatters: "Process creation helps administrators investigate which programs and commands were executed. Unexpected processes may require investigation.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the process name and executable path.",
      "Check which account started the process.",
      "Review the parent process and command line, if available.",
      "Investigate unfamiliar or suspicious executables."
    ]
  },

  "Security:4697": {
    title: "Service Installed",
    summary: "A new service was installed on the system.",
    whyItMatters: "Services can run automatically and with elevated permissions. Unexpected service installations may indicate unauthorized software or persistence.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the service name.",
      "Check the executable path.",
      "Verify the service account and startup type.",
      "Confirm that the installation was authorized."
    ]
  },

  "Security:4698": {
    title: "Scheduled Task Created",
    summary: "A new scheduled task was created.",
    whyItMatters: "Scheduled tasks can execute programs automatically. Unexpected tasks may be used to maintain access or run unwanted commands.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify the task name.",
      "Review its executable and command arguments.",
      "Check the account under which it runs.",
      "Verify that the task was authorized."
    ]
  },

  "Security:4719": {
    title: "Audit Policy Changed",
    summary: "The system's security auditing policy was changed.",
    whyItMatters: "Changes to audit policies can reduce the visibility of security events and make suspicious activity harder to detect.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Identify which audit policy changed.",
      "Check who performed the change.",
      "Compare the current policy with the approved configuration.",
      "Investigate unexpected reductions in auditing."
    ]
  },

  "Security:1102": {
    title: "Security Audit Log Cleared",
    summary: "The Windows Security audit log was cleared.",
    whyItMatters: "Clearing the Security log removes locally stored audit records. Unexpected clearing can be an attempt to hide activity.",
    risk: "High attention",
    riskColor: "red",
    actions: [
      "Identify who cleared the audit log.",
      "Verify whether the action was authorized.",
      "Check other available logs for suspicious activity.",
      "Investigate recent administrative logins and security changes."
    ]
  },

  // ================================================
  // SYSTEM EVENTS
  // ================================================

  "System:12": {
    title: "Operating System Started",
    summary: "Windows recorded that the operating system started.",
    whyItMatters: "This helps administrators track system startup and uptime.",
    risk: "Informational",
    riskColor: "blue",
    actions: [
      "Check whether the startup was expected.",
      "Compare the event time with maintenance schedules."
    ]
  },

  "System:13": {
    title: "Operating System Shutdown",
    summary: "Windows recorded that the operating system is shutting down.",
    whyItMatters: "This helps track shutdown activity and distinguish normal shutdowns from unexpected interruptions.",
    risk: "Informational",
    riskColor: "blue",
    actions: [
      "Verify whether the shutdown was planned.",
      "Check related shutdown and maintenance events."
    ]
  },

  "System:41": {
    title: "Unexpected System Restart",
    summary: "Windows detected that the system restarted without shutting down cleanly.",
    whyItMatters: "This can happen because of power loss, a system crash, a hang or an unexpected restart.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Check the system's power and hardware condition.",
      "Review nearby system errors.",
      "Look for bugcheck events and crash dumps.",
      "Check whether the restart happened during maintenance."
    ]
  },

  "System:1074": {
    title: "System Restart or Shutdown Initiated",
    summary: "A process or user initiated a Windows shutdown or restart.",
    whyItMatters: "This event can identify the process and account responsible for a restart or shutdown.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Identify the process that initiated the action.",
      "Check the account responsible.",
      "Review the stated reason and comment.",
      "Verify that the restart or shutdown was planned."
    ]
  },

  "System:6005": {
    title: "Event Log Service Started",
    summary: "The Windows Event Log service started.",
    whyItMatters: "This event commonly appears during system startup and helps establish system activity timelines.",
    risk: "Informational",
    riskColor: "blue",
    actions: [
      "Compare the timestamp with other startup events.",
      "Investigate only if the service startup was unexpected."
    ]
  },

  "System:6006": {
    title: "Event Log Service Stopped",
    summary: "The Windows Event Log service stopped.",
    whyItMatters: "This commonly occurs during an orderly shutdown. Unexpected service stops can interrupt event collection.",
    risk: "Context dependent",
    riskColor: "blue",
    actions: [
      "Check whether the system was shutting down.",
      "Investigate unexpected service stops.",
      "Verify that event collection resumed afterward."
    ]
  },

  "System:6008": {
    title: "Previous Shutdown Was Unexpected",
    summary: "Windows detected that the previous shutdown was unexpected.",
    whyItMatters: "This may indicate power loss, a crash or an unclean shutdown.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Check nearby Kernel-Power events.",
      "Review hardware and system error logs.",
      "Look for bugcheck information.",
      "Check whether the system experienced a power interruption."
    ]
  },

  "System:6009": {
    title: "Operating System Version Recorded",
    summary: "Windows recorded operating system version information during startup.",
    whyItMatters: "This helps establish system startup and operating system details.",
    risk: "Informational",
    riskColor: "blue",
    actions: [
      "Review the recorded operating system information if needed."
    ]
  },

  "System:7045": {
    title: "New Windows Service Installed",
    summary: "A new service was installed on the computer.",
    whyItMatters: "Services may run automatically and with elevated permissions. Unexpected installations should be investigated.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Check the service name and executable path.",
      "Review the service startup type.",
      "Identify the service account.",
      "Verify that the installation was authorized."
    ]
  },

  "System:1001": {
    title: "Windows Error or Bugcheck Reported",
    summary: "Windows recorded a bugcheck or system error report.",
    whyItMatters: "This may indicate a system crash, driver problem or operating system failure.",
    risk: "Needs attention",
    riskColor: "yellow",
    actions: [
      "Review the bugcheck code.",
      "Check whether a memory dump was created.",
      "Investigate recently installed drivers or updates.",
      "Look for related system events around the same time."
    ]
  },

  // ================================================
  // GROUP POLICY EVENTS
  // ================================================

  "GroupPolicy:5320": {
    title: "Group Policy Extension Check",
    summary: "Windows checked for Group Policy client-side extensions that are not part of the system.",
    whyItMatters: "This is related to Group Policy processing. By itself, this message does not indicate a security problem.",
    risk: "Informational",
    riskColor: "blue",
    actions: [
      "No action is normally required for this event alone.",
      "Check nearby Group Policy events if policy processing is failing.",
      "Investigate further if expected policies are not being applied."
    ]
  }
};

// ====================================================
// PUBLIC LOOKUP FUNCTION
// ====================================================

export function getEventExplanation(event) {
  if (!event) return null;

  const channel = String(event.logName || "");
  const eventId = String(event.eventId);

  const key = `${channel}:${eventId}`;

  return eventExplanations[key] || null;
}
