# Incident response

1. Open a private incident record with owner, timestamp, affected service, severity and evidence references. Preserve access logs and deployment records with least-privilege access. Keep credentials and customer records out of tickets and prompts.
2. For suspected account compromise, confirm authorized identity signals, contain affected access and request credential/session revocation. Inspect recent account links, exports and authentication events.
3. For suspected tenant data exposure, restrict the implicated route through the approved release process, preserve evidence, identify affected records using minimal access, and coordinate customer and regulatory communication with the owner and counsel.
4. For suspected malicious dependencies, freeze affected releases, capture artifact digests and lockfiles, identify reachable versions, and rebuild from a reviewed baseline before promotion.
5. For leaked credentials, document the path and service privately. Inventory consumers, get rotation approval, provision replacement material in the provider secret store, verify service health, then revoke old material and validate audit logs. Treat JWT key rotation as a possible session invalidation.
6. Restore service only after confirming corrective controls and rollback. Assign follow-up owners, add regression coverage and record the incident timeline and customer impact.
