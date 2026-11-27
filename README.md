# Serverless Greeting App with Views Counter

A small serverless web app on AWS. The page greets the visitor by name and shows a **Views** counter stored in DynamoDB.

## Architecture

![Architecure Png](architecure.png)


| Piece | Role |
|---|---|
| **S3** | Hosts `index.html`, `style.css`, `script.js` as a static website |
| **Lambda** | Increments the view count and returns it as JSON |
| **Lambda Function URL** | Public HTTPS endpoint the browser calls (CORS enabled) |
| **DynamoDB** | Stores the counter |


## How the counter works

- `updateCounter()` in `script.js` runs **once, when the page loads**.
- Each page load or refresh calls the Lambda, which adds 1 to DynamoDB and returns the new total.
- Pressing **Submit** only shows the greeting. It does **not** change the counter.

## Project structure

```
.
├── index.html
├── style.css
└── script.js
```

## Setup

All resources use the same region (this project used `eu-north-1`).

### 1. DynamoDB table

- Table name: `visitor-counter-yt`
- Partition key: `id` (String)
- Create one item: `id = "0"`, `views = 0` (**Number** type)

### 2. Lambda function

- Runtime: Python 3
- Paste the code in **lambda_function.py**, then click **Deploy**


`views` is a reserved word in DynamoDB, so the code uses the placeholder `#v`.

### 3. IAM permission for Lambda

Add an inline policy to the function's execution role:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["dynamodb:UpdateItem"],
    "Resource": "arn:aws:dynamodb:REGION:ACCOUNT_ID:table/visitor-counter-yt"
  }]
}
```

### 4. Function URL

- Lambda → **Configuration → Function URL → Create function URL**
- Auth type: `NONE`
- CORS: allow origin `*` (tighten to your S3 website URL later), methods `GET`, headers `content-type`
- Do **not** also add CORS headers in the Lambda code, or the browser sees duplicate headers.

Paste the URL into `script.js` where the `fetch(...)` call is.

### 5. S3 static website hosting

1. Create the bucket and upload `index.html`, `style.css`, `script.js` to the **root**.
2. **Properties → Static website hosting → Enable**, index document `index.html`.
3. **Permissions → Block public access → Edit →** untick *Block all public access* and save.
4. **Permissions → Bucket policy:**

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
  }]
}
```

5. Open the **Bucket website endpoint** (Properties tab, bottom). It contains `s3-website` in the URL.

> Do the Block Public Access change before saving the policy, or S3 will reject the policy.

## Why a bucket policy is needed

S3 buckets are private by default. Two settings control public access, and both must allow it:

1. **Block Public Access** is the master safety switch and must be off.
2. **The bucket policy** is the actual permission. It allows everyone to read (`s3:GetObject`) the files, and nothing else.

Visitors can only download the site files. They cannot upload, change or delete anything. Do not store private files in this bucket.

