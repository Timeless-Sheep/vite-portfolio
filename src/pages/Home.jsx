import React, { useState, useEffect } from "react";

function Home() {
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState("GET");
  const [body, setBody] = useState("");
  const [headers, setHeaders] = useState(
    '{ "Content-Type": "application/json" }'
  );
  const [showHeaders, setShowHeaders] = useState(false);
  const [response, setResponse] = useState("Waiting for request...");
  const [status, setStatus] = useState("-");
  const [responseTime, setResponseTime] = useState("-");
  const [loading, setLoading] = useState(false);

  const methods = ["GET", "POST", "PUT", "PATCH", "DELETE"];

  // Method button colors
  const methodColors = {
    GET: "bg-green-500 hover:bg-green-600",
    POST: "bg-blue-500 hover:bg-blue-600",
    PUT: "bg-yellow-500 hover:bg-yellow-600",
    PATCH: "bg-purple-500 hover:bg-purple-600",
    DELETE: "bg-red-500 hover:bg-red-600",
  };

  const formatJson = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch (e) {
      return jsonString;
    }
  };

  const handleFormatJson = (fieldValue, setField) => {
    setField(formatJson(fieldValue));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setResponse("Loading...");
    const startTime = new Date().getTime();

    try {
      let requestOptions = {
        method: method,
        headers: {},
      };

      // Parse headers if provided
      if (showHeaders && headers.trim()) {
        try {
          const headersObj = JSON.parse(headers);
          requestOptions.headers = { ...requestOptions.headers, ...headersObj };
        } catch (e) {
          throw new Error("Invalid headers JSON format");
        }
      }

      // Add body for methods that support it
      if (method !== "GET" && body.trim()) {
        try {
          JSON.parse(body); // Validate JSON
          requestOptions.body = body;
          // Ensure Content-Type if not provided
          if (!requestOptions.headers["Content-Type"]) {
            requestOptions.headers["Content-Type"] = "application/json";
          }
        } catch (e) {
          throw new Error("Invalid JSON format in request body");
        }
      }

      // Make the request
      const fullUrl = url.startsWith("http") ? url : `http://${url}`;
      const res = await fetch(fullUrl, requestOptions);
      const endTime = new Date().getTime();

      setStatus(`${res.status} ${res.statusText}`);
      setResponseTime(`${endTime - startTime} ms`);

      const responseText = await res.text();

      // Try to format as JSON if possible
      try {
        const parsedJson = JSON.parse(responseText);
        setResponse(JSON.stringify(parsedJson, null, 2));
      } catch (e) {
        setResponse(responseText);
      }
    } catch (error) {
      setStatus("Error");
      setResponseTime("-");
      setResponse(error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyResponseToClipboard = () => {
    navigator.clipboard.writeText(response).then(() => {
      // Optional: Add toast notification here
      console.log("Response copied to clipboard");
    });
  };

  const clearResponse = () => {
    setResponse("Waiting for request...");
    setStatus("-");
    setResponseTime("-");
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            HTTP Request Tool
          </h1>
          <p className="text-gray-600">
            Test your APIs with this simple HTTP client
          </p>
        </header>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Request Form */}
          <div className="p-6 border-b border-gray-100">
            <form onSubmit={handleSubmit}>
              {/* URL Input */}
              <div className="mb-6">
                <label
                  htmlFor="url"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  URL
                </label>
                <div className="flex rounded-md shadow-sm">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                    https://
                  </span>
                  <input
                    type="url"
                    id="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="flex-1 block w-full rounded-none rounded-r-md border-gray-300 border p-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="api.example.com/endpoint"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Method Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    HTTP Method
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {methods.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMethod(m)}
                        className={`text-white font-medium py-2 px-3 rounded text-sm transition-colors ${
                          method === m
                            ? `${methodColors[m]} shadow-md transform scale-105`
                            : `${methodColors[m]} opacity-70 hover:opacity-100`
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Headers Toggle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Options
                  </label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setShowHeaders(!showHeaders)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                        showHeaders ? "bg-blue-600" : "bg-gray-200"
                      }`}
                      role="switch"
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          showHeaders ? "translate-x-5" : "translate-x-0"
                        }`}
                      ></span>
                    </button>
                    <span className="ml-3 text-sm text-gray-600">
                      {showHeaders
                        ? "Hide custom headers"
                        : "Add custom headers"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Request Body */}
              {(method === "POST" ||
                method === "PUT" ||
                method === "PATCH" ||
                method === "DELETE") && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-1">
                    <label
                      htmlFor="body"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Request Body (JSON)
                    </label>
                    <button
                      type="button"
                      onClick={() => handleFormatJson(body, setBody)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      Format JSON
                    </button>
                  </div>
                  <textarea
                    id="body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={6}
                    className="json-textarea w-full border border-gray-300 rounded-md p-3 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
                    placeholder='{ "key": "value" }'
                    style={{
                      fontFamily: "Fira Code, monospace",
                      fontSize: "14px",
                    }}
                  />
                </div>
              )}

              {/* Headers Input */}
              {showHeaders && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-1">
                    <label
                      htmlFor="headers"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Headers (JSON)
                    </label>
                    <button
                      type="button"
                      onClick={() => handleFormatJson(headers, setHeaders)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      Format JSON
                    </button>
                  </div>
                  <textarea
                    id="headers"
                    value={headers}
                    onChange={(e) => setHeaders(e.target.value)}
                    rows={4}
                    className="json-textarea w-full border border-gray-300 rounded-md p-3 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
                    placeholder='{ "Content-Type": "application/json" }'
                    style={{
                      fontFamily: "Fira Code, monospace",
                      fontSize: "14px",
                    }}
                  />
                </div>
              )}

              {/* Submit Button */}
              <div className="flex justify-center mt-8">
                <button
                  type="submit"
                  disabled={loading || !url}
                  className={`inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
                    loading || !url
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Sending...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-paper-plane mr-2"></i>
                      Send Request
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Response Section */}
          <div className="bg-gray-50 p-6">
            <div className="flex items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900">Response</h2>
              <div className="ml-auto flex space-x-2">
                <button
                  onClick={copyResponseToClipboard}
                  className="text-gray-500 hover:text-gray-700 p-1 rounded transition-colors"
                  title="Copy response"
                >
                  <i className="far fa-copy"></i>
                </button>
                <button
                  onClick={clearResponse}
                  className="text-gray-500 hover:text-gray-700 p-1 rounded transition-colors"
                  title="Clear response"
                >
                  <i className="far fa-trash-alt"></i>
                </button>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg min-h-[200px]">
              <div className="flex border-b border-gray-200">
                <div className="px-4 py-2 text-sm font-medium text-gray-500">
                  Status
                </div>
                <div className="px-4 py-2 text-sm text-gray-900">{status}</div>
              </div>
              <div className="flex border-b border-gray-200">
                <div className="px-4 py-2 text-sm font-medium text-gray-500">
                  Time
                </div>
                <div className="px-4 py-2 text-sm text-gray-900">
                  {responseTime}
                </div>
              </div>
              <div className="p-4">
                <pre
                  className="text-sm overflow-auto max-h-80 whitespace-pre-wrap"
                  style={{ fontFamily: "Fira Code, monospace" }}
                >
                  {response}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>Built with React and Tailwind CSS</p>
        </footer>
      </div>
    </div>
  );
}

export default Home;
