# Portable DAB deployment contract

Synthetic proof of concept only. No DRAGON or Release Forge dependency.
The root bundle declares the app resource; app.yaml remains the runtime contract.
CLI version 1.25.0 is the proposed pinned baseline, subject to workspace validation.
DEV and TEST are synthetic targets. No PROD target is provided before operational authorization.

## Prepare

Use a clean checkout of an approved commit. Run python3 scripts/prepare-bundle.py.
Only committed allowlisted runtime files enter bundle-source/app; the manifest records
the commit and SHA-256 of each file. No operational corpus, credentials, CI logs or
security evidence enters the payload. The staging directory is disposable.
The Vite build is currently performed by app.yaml at startup.

## Validate

Configure an approved Databricks OAuth identity (U2M locally or dedicated M2M in CI).
Set DATABRICKS_HOST and BUNDLE_VAR_app_name explicitly for the intended target.
Run databricks bundle validate -t dev (or test). The manual GitHub workflow
validates only; it does not deploy. Configure the appkit-validation environment
with restricted access and approvals before supplying credentials.

## Authorized deployment (not automated in this increment)

Require exact-commit green security and functional checks, visual approval, committed
dependency lockfile, verified workspace compatibility and explicit authorization.
Run python3 scripts/prepare-bundle.py --require-lock before any authorized deployment.
For an existing app, inspect it and bind the resource key navigator to its existing
app name with databricks bundle deployment bind navigator APP_NAME -t TARGET.
Do not bind or deploy without confirming target workspace, name, permissions and slot.
Then run databricks bundle validate -t TARGET, databricks bundle deploy -t TARGET,
and databricks bundle run navigator -t TARGET. No force or destroy operations.
Verify app deployment status, authenticated acknowledgment, identity, CGM and UI
smoke tests. Retain the approved commit, payload manifest, dependency/SBOM and
security evidence, workspace/app identity, deployment ID and results.
Rollback is a separately authorized redeployment of a previously approved commit.

## Remaining gates

Dependency lockfile and reproducible build, authenticated AppKit testing, app permissions,
actual DAB validation, protected deployment workflow, and operational access controls
remain outstanding. No authorized operational corpus or persistent audit backend is included.

Commercial PoC target host: https://dbc-045433f3-7964.cloud.databricks.com (workspace 7474654475322205). App name: tech-pubs-navigator. DAB creates the application; no manual provisioning or binding. The dev target uses production deployment mode for a stable app name and deployment state, while all app data and handling remain synthetic. Target credentials and workspace permissions are not yet verified.

## Personal workspace deployment experiment

The commercial deployment workflow offers personal-quota-test (a distinct app and
bundle state) and dev (the existing app, retaining the original deployment state).
Both targets sync source to the designated user's personal workspace. The bundle
creates its configured file_path during deployment; no manual directory preparation
is required. The deployment identity must already have permission to create the path
under the destination user's home. If the platform denies access, stop and report
the authorization error; do not escalate privileges, change identities or silently
fall back to another directory.
Do not change the existing dev root_path or state_path.
If the parallel app is rejected by quota, retain the error and select dev to relocate
the existing app source. No automatic retry, quota bypass, deletion or destruction.
If the parallel app succeeds, verify its acknowledgment and UI and its source path
before separately authorizing deletion of the original deployment.
