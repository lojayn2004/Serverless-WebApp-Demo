import json
import boto3

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("visitor-counter-yt")

def lambda_handler(event, context):
    response = table.update_item(
        Key={"id": "0"},
        UpdateExpression="ADD #v :inc",
        ExpressionAttributeNames={"#v": "views"},
        ExpressionAttributeValues={":inc": 1},
        ReturnValues="UPDATED_NEW",
    )
    count = int(response["Attributes"]["views"])
    return {
        "statusCode": 200,
        "body": json.dumps({"count": count}),
    }